import { BadRequestException } from '@nestjs/common';
import { SvgProcessorService } from './svg-processor.service';

describe('SvgProcessorService', () => {
  let service: SvgProcessorService;

  beforeEach(() => {
    service = new SvgProcessorService();
  });

  it('strips <script>, onload, onerror, and <foreignObject> XSS vectors', () => {
    const malicious = `
      <svg viewBox="0 0 200 200" onload="alert(1)">
        <script>alert("xss")</script>
        <foreignObject width="100" height="100">
          <body xmlns="http://www.w3.org/1999/xhtml"><img src="x" onerror="alert(2)"/></body>
        </foreignObject>
        <path d="M10 10 H 90 V 90 H 10 Z" fill="#6d28f5" onclick="evil()" />
      </svg>
    `;

    const result = service.process(malicious, '#6D28F5');

    expect(result.sanitizedSvg).not.toContain('<script');
    expect(result.sanitizedSvg).not.toContain('foreignObject');
    expect(result.sanitizedSvg).not.toContain('onload');
    expect(result.sanitizedSvg).not.toContain('onerror');
    expect(result.sanitizedSvg).not.toContain('onclick');
    expect(result.sanitizedSvg).toContain('#6D28F5');
    expect(result.viewBox).toBe('0 0 200 200');
    expect(result.dynamicColorHex).toBe('#6D28F5');
  });

  it('rejects DOCTYPE/XXE and strips external hrefs while preserving internal #id refs', () => {
    expect(() =>
      service.process(
        `<!DOCTYPE svg [<!ENTITY xxe "boom">]><svg viewBox="0 0 10 10"><rect width="10" height="10"/></svg>`,
      ),
    ).toThrow(BadRequestException);

    const svgWithRefs = `
      <svg viewBox="0 0 100 100" xmlns:xlink="http://www.w3.org/1999/xlink">
        <defs><linearGradient id="grad"><stop offset="0%" stop-color="#6D28F5"/></linearGradient></defs>
        <rect width="50" height="50" fill="url(#grad)"/>
        <use xlink:href="javascript:alert(1)" />
        <use href="https://evil.example/payload.svg#x" />
      </svg>
    `;

    const result = service.process(svgWithRefs);
    expect(result.sanitizedSvg).not.toContain('javascript:');
    expect(result.sanitizedSvg).not.toContain('evil.example');
    expect(result.sanitizedSvg).toMatch(/apx-[0-9a-f]{8}-grad/);
  });

  it('inlines Adobe Illustrator <style> classes before stripping <style>', () => {
    const illustratorSvg = `
      <svg viewBox="0 0 120 120">
        <style>.cls-1{fill:#6d28f5;}.cls-2{fill:rgb(17, 24, 39);}</style>
        <circle class="cls-1" cx="60" cy="60" r="40"/>
        <rect class="cls-2" x="10" y="10" width="20" height="20"/>
      </svg>
    `;

    const result = service.process(illustratorSvg);
    expect(result.sanitizedSvg).not.toContain('<style');
    expect(result.sanitizedSvg).toContain('#6D28F5');
    expect(result.sanitizedSvg).toContain('#111827');
    expect(result.dynamicColorHex).toBe('#6D28F5');
  });

  it('derives viewBox from width/height when missing and rejects SVGs without dimensions', () => {
    const withDims = `<svg width="320" height="240"><rect width="320" height="240" fill="#abc"/></svg>`;
    const result = service.process(withDims);
    expect(result.viewBox).toBe('0 0 320 240');
    expect(result.dynamicColorHex).toBe('#AABBCC');

    expect(() =>
      service.process(`<svg><rect width="10" height="10"/></svg>`),
    ).toThrow(BadRequestException);
  });
});
