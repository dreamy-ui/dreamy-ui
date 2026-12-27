export function mapJsx(root: string, jsx: string[]): string[] {
    return [root, ...jsx.map((item) => `${root}.${item}`)];
}
