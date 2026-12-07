import { cpSync } from 'node:fs'
import StyleDictionary from 'style-dictionary'
import { getBrandConfigs } from './configs/brands'
import { FONTS_FOLDER, getTypoConfig } from './configs/formatters/getTypoConfig'

const sd = new StyleDictionary()

//  Build the cross-brand configs
const StyleDictionaryGlobal = await sd.extend(getTypoConfig(sd))
StyleDictionaryGlobal.buildAllPlatforms()

//  Ship the font files next to `font-faces.css`, which references them
cpSync('src/fonts', `lib/global/${FONTS_FOLDER}`, { recursive: true })

//  Build the brand-specific configs
const brandConfigs = getBrandConfigs(sd)
for (const config of brandConfigs) {
  const StyleDictionaryBrand = await sd.extend(config)
  StyleDictionaryBrand.buildAllPlatforms()
}
