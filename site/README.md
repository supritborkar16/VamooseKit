# The VamooseKit website

Five pages about the kit, with demos you can use. It is not part of the kit: `.gitattributes` keeps it out of the ZIP that people download.

```powershell
npm install
npm run dev
```

`npm run build` makes the finished site in `dist`. It works from any folder on any web host.

| Where | What |
|---|---|
| `src/pages/` | The five pages |
| `src/parts/` | The demos. Their rules and numbers follow `app/`, so change them together |
| `src/components/` | From [React Bits](https://reactbits.dev), added with `npx shadcn add @react-bits/<name>` |
| `src/pages/Watch.tsx` | The list of videos |
| `mockups/` | The five openings and logos that were compared. Not part of the finished site |

The site is live at https://supritborkar16.github.io/VamooseKit/. GitHub Pages builds it again after every change to `site/` or `docs/` on `main`, through the workflow **Website**.
