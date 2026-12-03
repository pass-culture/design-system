import { TransformedToken } from 'style-dictionary'
import { FormatFn } from 'style-dictionary/types'
import { ConfigFormatter } from '../../types'
import { fileHeader } from 'style-dictionary/utils'

const FONT_UNICODE_RANGE =
  'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'

// The font files (`src/fonts`) are copied in `lib/global/fonts` by the build, next to `font-faces.css`
export const FONTS_FOLDER = 'fonts'

// `font-style`, `font-display` and `unicode-range` take keywords / ranges: wrapped in quotes,
// the declarations are invalid and ignored by browsers (e.g. `font-display` falls back to `auto`).
export function createFontFace(name: TransformedToken, file: TransformedToken) {
  return [
    '@font-face {',
    ` font-family: "${name.value}";`,
    ` font-style: ${name.value.includes('Italic') ? 'italic' : 'normal'};`,
    ` src: url(./${FONTS_FOLDER}/${file.value}) format('woff2');`,
    ` font-display: swap;`,
    ` unicode-range: ${FONT_UNICODE_RANGE};`,
    '}',
  ]
    .filter(Boolean)
    .join('\n')
}

const sdFontFacesFormatter: FormatFn = async ({ dictionary, file }) => {
  const fonts = Object.entries(dictionary.tokens.fontFamily || {}).map(([key, val]) =>
    createFontFace(val.name, val.file)
  )

  return `${await fileHeader({
    file,
    formatting: {
      fileHeaderTimestamp: true,
    },
  })}\n${fonts.join('\n\n')}`
}

export function createFontPreloadsModule(fontFiles: string[]) {
  return [
    `// Names of the font files, located in the \`${FONTS_FOLDER}\` folder next to \`font-faces.css\``,
    `export const fontFiles = ${JSON.stringify(fontFiles, null, 2)}`,
    '',
    '// `getUrl` returns the URL at which the app serves a font file (e.g. the hashed asset URL emitted by its bundler)',
    'export const fontPreloads = (getUrl: (fontFile: string) => string) =>',
    '  fontFiles',
    '    .map((fontFile) => `<link rel="preload" href="${getUrl(fontFile)}" as="font" type="font/woff2" crossorigin/>`)',
    "    .join('\\n')",
  ].join('\n')
}

const sdFontPreloadsFormatter: FormatFn = async ({ dictionary, file }) => {
  const fontFiles = Object.values(dictionary.tokens.fontFamily || {}).map((font) => font.file.value)

  return `${await fileHeader({
    file,
    formatting: {
      fileHeaderTimestamp: true,
    },
  })}\n${createFontPreloadsModule(fontFiles)}\n`
}

export const getTypoConfig: ConfigFormatter = (sd) => {
  sd.registerFormat({
    name: 'css/font-faces',
    format: sdFontFacesFormatter,
  })

  sd.registerFormat({
    name: 'ts/font-preloads',
    format: sdFontPreloadsFormatter,
  })

  return {
    source: ['src/tokens/global/typography/**/*.json'],
    platforms: {
      css: {
        transforms: ['name/kebab'],
        buildPath: 'lib/global/',
        files: [
          {
            destination: 'font-faces.css',
            format: 'css/font-faces',
          },
        ],
      },
      js: {
        transforms: ['name/kebab'],
        buildPath: 'lib/global/',
        files: [
          {
            destination: 'font-preloads.ts',
            format: 'ts/font-preloads',
          },
        ],
      },
    },
  }
}
