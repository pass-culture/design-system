import { describe, expect, test } from 'vitest'
import { TransformedToken } from 'style-dictionary'
import { createFontFace } from './getTypoConfig'

const token = (value: string) => ({ value }) as TransformedToken

describe('createFontFace', () => {
  test('should declare the font family and its source', () => {
    const fontFace = createFontFace(token('Montserrat-Medium'), token('https://fonts.example/medium.woff2'))

    expect(fontFace).toContain(' font-family: "Montserrat-Medium";')
    expect(fontFace).toContain(" src: url(https://fonts.example/medium.woff2) format('woff2');")
  })

  test('should not quote the descriptors that take keywords or ranges, which would make them invalid', () => {
    const fontFace = createFontFace(token('Montserrat-Medium'), token('https://fonts.example/medium.woff2'))

    expect(fontFace).toContain(' font-style: normal;')
    expect(fontFace).toContain(' font-display: swap;')
    expect(fontFace).toMatch(/ unicode-range: U\+0000-00FF, U\+0131,[^"]*;/)
    expect(fontFace).not.toMatch(/(font-style|font-display|unicode-range): "/)
  })

  test('should declare the italic fonts as italic', () => {
    const fontFace = createFontFace(token('Montserrat-MediumItalic'), token('https://fonts.example/italic.woff2'))

    expect(fontFace).toContain(' font-style: italic;')
  })
})
