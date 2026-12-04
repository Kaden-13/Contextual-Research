"""Build Phase3_Verification_Report.pdf from Phase3_Verification_Report.md.
Markdown to HTML with pandoc, then a tagged, bookmarked PDF with headless Chrome.
Run: python3 build_report.py"""
import asyncio, re, subprocess
from pathlib import Path

HERE = Path(__file__).parent
SRC = HERE / "Phase3_Verification_Report.md"
HTML = HERE / "_build.html"
PDF = HERE / "Phase3_Verification_Report.pdf"

subprocess.run(["pandoc", str(SRC), "-s", "--css", "report.css", "--metadata", "title=Phase 3 Verification Report",
                "-o", str(HTML), "--resource-path", str(HERE)], check=True)
html = HTML.read_text()
html = re.sub(r'<header id="title-block-header">.*?</header>', "", html, flags=re.S)  # the cover page carries the title
HTML.write_text(html)


async def pdf():
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page()
        await pg.goto(HTML.resolve().as_uri())
        await pg.wait_for_timeout(400)
        await pg.pdf(path=str(PDF), format="Letter", print_background=True,
                     margin={"top": "0.8in", "bottom": "0.8in", "left": "0.85in", "right": "0.85in"},
                     tagged=True, outline=True, display_header_footer=True, header_template="<span></span>",
                     footer_template='<div style="font:10px Inter,Arial;color:#333;width:100%;text-align:center">'
                                     'Phase 3 Verification Report, Kaden Donaldson, page <span class="pageNumber"></span> of '
                                     '<span class="totalPages"></span></div>')
        await b.close()

asyncio.run(pdf())
HTML.unlink()
print("built", PDF)
