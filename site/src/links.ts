export const REPO = 'https://github.com/supritborkar16/VamooseKit';
export const ZIP = `${REPO}/archive/refs/heads/main.zip`;
export const src = (file: string, line?: number) => `${REPO}/blob/main/${file}${line ? `#L${line}` : ''}`;
