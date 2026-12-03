import { describe, expect, test } from 'vitest'
import { TransformedToken } from 'style-dictionary'
import { createFontFace, createFontPreloadsModule } from './getTypoConfig'

const token = (value: string) => ({ value }) as TransformedToken

describe('createFontFace', () => {
  test('should declare the font family and its source, a font file shipped with the package', () => {
    const fontFace = createFontFace(token('Montserrat-Medium'), token('montserrat-medium.woff2'))

    expect(fontFace).toContain(' font-family: "Montserrat-Medium";')
    expect(fontFace).toContain(" src: url(./fonts/montserrat-medium.woff2) format('woff2');")
  })

  test('should not quote the descriptors that take keywords or ranges, which would make them invalid', () => {
    const fontFace = createFontFace(token('Montserrat-Medium'), token('montserrat-medium.woff2'))

    expect(fontFace).toContain(' font-style: normal;')
    expect(fontFace).toContain(' font-display: swap;')
    expect(fontFace).toMatch(/ unicode-range: U\+0000-00FF, U\+0131,[^"]*;/)
    expect(fontFace).not.toMatch(/(font-style|font-display|unicode-range): "/)
  })

  test('should declare the italic fonts as italic', () => {
    const fontFace = createFontFace(token('Montserrat-MediumItalic'), token('montserrat-medium-italic.woff2'))

    expect(fontFace).toContain(' font-style: italic;')
  })
})

describe('createFontPreloadsModule', () => {
  const module = createFontPreloadsModule(['montserrat-medium.woff2', 'montserrat-bold.woff2'])

  test('should list the font files', () => {
    expect(module).toContain('export const fontFiles = [\n  "montserrat-medium.woff2",\n  "montserrat-bold.woff2"\n]')
  })

  test('should generate a preload function taking the URL of each file from the app', () => {
    expect(module).toContain('export const fontPreloads = (getUrl: (fontFile: string) => string) =>')
    expect(module).toContain('<link rel="preload" href="${getUrl(fontFile)}" as="font" type="font/woff2" crossorigin/>')
  })

  test('should not reference a third-party host', () => {
    expect(module).not.toContain('gstatic')
  })
})
