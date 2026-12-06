import { BadRequestException, Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import DOMPurify from 'isomorphic-dompurify';
import { optimize, type Config as SvgoConfig } from 'svgo';
import { normalizeHexColor } from '../../common/utils/slug.util';

export interface DetectedSvgColor {
  hex: string;
  count: number;
}

export interface ProcessedSvgResult {
  sanitizedSvg: string;
  viewBox: string;
  dynamicColorHex: string;
  detectedColors: DetectedSvgColor[];
  originalBytes: number;
  optimizedBytes: number;
}

const MAX_SVG_BYTES = 307_200; // 300 KB

const ALLOWED_SVG_TAGS = [
  'svg',
  'g',
  'path',
  'rect',
  'circle',
  'ellipse',
  'line',
  'polyline',
  'polygon',
  'defs',
  'linearGradient',
  'radialGradient',
  'stop',
  'clipPath',
  'mask',
  'pattern',
  'title',
  'desc',
  'use',
];

const FORBIDDEN_SVG_TAGS = [
  'script',
  'foreignObject',
  'style',
  'iframe',
  'object',
  'embed',
  'audio',
  'video',
  'animate',
  'animateMotion',
  'animateTransform',
  'set',
  'a',
];

const NEUTRAL_HEXES = new Set([
  '#FFFFFF',
  '#000000',
  '#F9FAFB',
  '#F3F4F6',
  '#E5E7EB',
  '#D1D5DB',
  '#111827',
  '#0F172A',
]);

@Injectable()
export class SvgProcessorService {
  /**
   * Sanitizes, optimizes, and extracts geometry/color metadata from user-supplied SVG markup.
   */
  process(
    rawSvg: string,
    requestedDynamicHex?: string,
  ): ProcessedSvgResult {
    const trimmed = (rawSvg || '').trim();
    if (!trimmed) {
      throw new BadRequestException('SVG content cannot be empty.');
    }

    const originalBytes = Buffer.byteLength(trimmed, 'utf8');
    if (originalBytes > MAX_SVG_BYTES) {
      throw new BadRequestException(
        `SVG exceeds maximum allowed size of ${MAX_SVG_BYTES / 1024} KB.`,
      );
    }

    if (/<!(DOCTYPE|ENTITY)/i.test(trimmed)) {
      throw new BadRequestException(
        'SVG must not contain DOCTYPE or XML ENTITY declarations.',
      );
    }

    if (!/<svg[\s>]/i.test(trimmed)) {
      throw new BadRequestException('Input does not contain a valid <svg> root element.');
    }

    // 1. Inline safe <style> rules (common in Adobe Illustrator exports) before stripping <style>
    let preInlined = trimmed;
    try {
      const inlinePass = optimize(trimmed, {
        plugins: [
          {
            name: 'inlineStyles',
            params: { onlyMatchedOnce: false },
          },
        ],
      });
      if (inlinePass.data) {
        preInlined = inlinePass.data;
      }
    } catch {
      preInlined = trimmed;
    }

    // 2. Strict DOMPurify sanitization against XSS, foreignObject, and unsafe href/event handlers
    const sanitized = this.sanitizeMarkup(preInlined);
    if (!/<svg[\s>]/i.test(sanitized)) {
      throw new BadRequestException(
        'SVG was rejected because no valid <svg> geometry remained after sanitization.',
      );
    }

    // Capture fallback viewBox or numeric width/height before SVGO strips dimensions
    const fallbackViewBox = this.extractOrDeriveViewBox(sanitized);
    if (!fallbackViewBox) {
      throw new BadRequestException(
        'SVG must define a valid viewBox attribute or numeric width and height.',
      );
    }

    const withViewBox = /\bviewBox\s*=/i.test(sanitized)
      ? sanitized
      : sanitized.replace(/<svg\b/i, `<svg viewBox="${fallbackViewBox}"`);

    // 3. Optimize with SVGO: preserve viewBox, convert all colors to 6-digit hex, prefix IDs
    const uniquePrefix = `apx-${crypto.randomBytes(4).toString('hex')}`;
    const svgoConfig: SvgoConfig = {
      multipass: true,
      plugins: [
        {
          name: 'preset-default',
          params: {
            overrides: {
              removeViewBox: false,
              cleanupIds: false,
              convertColors: {
                names2hex: true,
                rgb2hex: true,
                shorthex: false,
                shortname: false,
              },
            },
          },
        },
        'removeDimensions',
        {
          name: 'prefixIds',
          params: {
            prefix: uniquePrefix,
            delim: '-',
          },
        },
      ],
    };

    const optimized = optimize(withViewBox, svgoConfig);
    // Re-sanitize final SVGO output as defense-in-depth and uppercase all hex codes
    const finalSvg = this.uppercaseHexLiterals(
      this.sanitizeMarkup(optimized.data),
    );

    const viewBox = this.extractOrDeriveViewBox(finalSvg) || fallbackViewBox;
    const detectedColors = this.extractHexColors(finalSvg);

    const dynamicColorHex = this.resolveDynamicColor(
      detectedColors,
      requestedDynamicHex,
    );

    return {
      sanitizedSvg: finalSvg,
      viewBox,
      dynamicColorHex,
      detectedColors,
      originalBytes,
      optimizedBytes: Buffer.byteLength(finalSvg, 'utf8'),
    };
  }

  private sanitizeMarkup(svgMarkup: string): string {
    const cleaned = DOMPurify.sanitize(svgMarkup, {
      ALLOWED_TAGS: ALLOWED_SVG_TAGS,
      FORBID_TAGS: FORBIDDEN_SVG_TAGS,
      FORBID_ATTR: [
        'onload',
        'onerror',
        'onclick',
        'onmouseover',
        'onmouseout',
        'onmouseenter',
        'onmouseleave',
        'onfocus',
        'onblur',
        'onchange',
        'oninput',
        'onsubmit',
      ],
      ALLOW_DATA_ATTR: false,
    });

    // Strip any external or scriptable href/xlink:href (allow only local #fragment references)
    return cleaned.replace(
      /\s(?:xlink:)?href\s*=\s*(["'])(.*?)\1/gi,
      (_match, quote: string, val: string) => {
        const trimmedVal = val.trim();
        if (trimmedVal.startsWith('#') && !/[:()]/.test(trimmedVal)) {
          return ` href=${quote}${trimmedVal}${quote}`;
        }
        return '';
      },
    );
  }

  private extractOrDeriveViewBox(svgMarkup: string): string | null {
    const rootMatch = /<svg\b([^>]*)>/i.exec(svgMarkup);
    if (!rootMatch) return null;
    const attrs = rootMatch[1];

    const vbMatch = /\bviewBox\s*=\s*["']([^"']+)["']/i.exec(attrs);
    if (vbMatch) {
      const nums = vbMatch[1]
        .trim()
        .split(/[\s,]+/)
        .map(Number);
      if (
        nums.length === 4 &&
        nums.every((n) => Number.isFinite(n)) &&
        nums[2] > 0 &&
        nums[3] > 0
      ) {
        return nums.join(' ');
      }
    }

    const wMatch = /\bwidth\s*=\s*["']([0-9.]+)(?:px)?["']/i.exec(attrs);
    const hMatch = /\bheight\s*=\s*["']([0-9.]+)(?:px)?["']/i.exec(attrs);
    if (wMatch && hMatch) {
      const w = Number(wMatch[1]);
      const h = Number(hMatch[1]);
      if (Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0) {
        return `0 0 ${w} ${h}`;
      }
    }

    return null;
  }

  private uppercaseHexLiterals(svgMarkup: string): string {
    return svgMarkup.replace(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g, (full) => {
      return normalizeHexColor(full) || full.toUpperCase();
    });
  }

  extractHexColors(svgMarkup: string): DetectedSvgColor[] {
    const counts = new Map<string, number>();
    const matches = svgMarkup.matchAll(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g);

    for (const match of matches) {
      const hex = normalizeHexColor(match[0]);
      if (!hex) continue;
      counts.set(hex, (counts.get(hex) || 0) + 1);
    }

    return Array.from(counts.entries())
      .map(([hex, count]) => ({ hex, count }))
      .sort((a, b) => b.count - a.count);
  }

  private resolveDynamicColor(
    detectedColors: DetectedSvgColor[],
    requestedDynamicHex?: string,
  ): string {
    if (requestedDynamicHex && requestedDynamicHex.trim()) {
      const normalized = normalizeHexColor(requestedDynamicHex);
      if (!normalized) {
        throw new BadRequestException(
          'dynamic_color_hex must be a valid 3 or 6-digit hex color (e.g. #6D28F5).',
        );
      }
      const existsInSvg = detectedColors.some((c) => c.hex === normalized);
      if (!existsInSvg) {
        throw new BadRequestException(
          `Selected dynamic color ${normalized} was not found in the SVG.`,
        );
      }
      return normalized;
    }

    const nonNeutral = detectedColors.find((c) => !NEUTRAL_HEXES.has(c.hex));
    if (nonNeutral) return nonNeutral.hex;
    if (detectedColors.length > 0) return detectedColors[0].hex;
    return '#6D28F5';
  }
}
