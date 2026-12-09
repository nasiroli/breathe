"""Cleanup pass for the Uniwind codemod."""
import re, pathlib

ROOT = pathlib.Path('/Users/nasiroli/Projects/Nasiroli/HomeCare/breathe')
FILES = sorted((ROOT / 'src/app').rglob('*.tsx'))

for path in FILES:
    text = path.read_text()
    orig = text

    # Horizontal ScrollView contentContainerStyle -> contentContainerClassName
    text = re.sub(r'contentContainerStyle=\{\[styles\.(\w+), \{ gap: spacing\.sm, marginTop: spacing\.md \}\]\}',
                  lambda m: 'contentContainerClassName="pr-2 gap-2 mt-4"', text)
    text = re.sub(r'contentContainerStyle=\{\[styles\.(\w+), \{ gap: spacing\.sm, marginTop: spacing\.sm \}\]\}',
                  lambda m: 'contentContainerClassName="pr-2 gap-2 mt-2"', text)
    text = re.sub(r'contentContainerStyle=\{\[styles\.(\w+), \{ gap: spacing\.sm \}\]\}',
                  lambda m: 'contentContainerClassName="pr-2 gap-2"', text)

    # Multi-style TextInput arrays
    text = re.sub(r'style=\{\[styles\.input, styles\.multiline, \{ color: colors\.text, backgroundColor: colors\.surfaceSoft, borderRadius: radius\.md, marginTop: spacing\.sm \}\]\}',
                  'className="px-3.5 py-3 text-[15px] min-h-[74px] rounded-[18px] text-foreground bg-surface-soft mt-2" style={{ textAlignVertical: \'top\' }}', text)
    text = re.sub(r'style=\{\[styles\.input, styles\.smallMultiline, \{ color: colors\.text, backgroundColor: colors\.surface, borderRadius: radius\.md \}\]\}',
                  'className="p-3.5 text-[15px] min-h-17 rounded-[18px] text-foreground bg-surface mt-2" style={{ textAlignVertical: \'top\' }}', text)
    text = re.sub(r'style=\{\[styles\.input, styles\.multiline, \{ color: colors\.text, backgroundColor: colors\.surfaceSoft, borderRadius: radius\.md, marginTop: spacing\.sm \}\]\}',
                  'className="p-3.5 text-[15px] min-h-[150px] rounded-[18px] text-foreground bg-surface-soft mt-2" style={{ textAlignVertical: \'top\' }}', text)

    # StyleSheet.absoluteFill -> explicit absolute style
    text = text.replace('style={StyleSheet.absoluteFill}', "style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}")

    # Remove now-unused styles objects
    if 'styles.' not in text:
        text = re.sub(r'\nconst styles = \{\n(?:  \w+: \'[^\']*\',\n)+\} as const;\n', '\n', text)

    # Fix useTheme/useColors imports and calls
    if 'useTheme()' in text and "from '@/theme'" not in text:
        text = text.replace('const { colors, radius, spacing } = useTheme();', 'const colors = useColors();')
        text = text.replace('const { colors, spacing } = useTheme();', 'const colors = useColors();')
        text = text.replace('const { colors } = useTheme();', 'const colors = useColors();')
        text = text.replace('const { radius, spacing } = useTheme();', '')
        text = text.replace('const { spacing } = useTheme();', '')
    if 'useColors()' in text and "import { useColors } from '@/theme';" not in text and "from '@/theme'" not in text:
        idx = text.rfind('import ')
        end = text.find('\n', idx)
        text = text[:end+1] + "import { useColors } from '@/theme';\n" + text[end+1:]

    # Remove unused destructured names from useTheme calls
    def prune(m):
        names = [n.strip() for n in m.group(1).split(',') if n.strip()]
        rest = text[m.end():]
        kept = [n for n in names if re.search(r'\b' + re.escape(n) + r'\.', rest)]
        if not kept:
            return ''
        return f"const {{ {', '.join(kept)} }} = useTheme();"
    text = re.sub(r'const \{ ([^}]*?) \} = useTheme\(\);', prune, text)

    # Remove unused useTheme import
    if 'useTheme()' not in text:
        text = re.sub(r"import \{ useTheme \} from '@/theme';\n", '', text)
        text = re.sub(r"import \{ useTheme \} from '@/theme';", '', text)

    if text != orig:
        path.write_text(text)
        print('cleaned', path.relative_to(ROOT))
