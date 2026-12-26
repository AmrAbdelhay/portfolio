from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph

OUT = Path(__file__).resolve().parents[1] / "public" / "Amr-Abdelhay-CV.pdf"
W, H = A4
c = canvas.Canvas(str(OUT), pagesize=A4)
c.setTitle("Amr Ahmed Abdelhay - Digital Marketing Specialist")
c.setAuthor("Amr Ahmed Abdelhay")
ink = colors.HexColor("#182e34")
accent = colors.HexColor("#076555")
left, right = 44, W - 44
width = right-left
body = ParagraphStyle("body", fontName="Helvetica", fontSize=11, leading=15.3, textColor=ink, alignment=TA_LEFT)
y = H - 42

def text(html, after=5):
    global y
    p = Paragraph(html, body)
    _, h = p.wrap(width, H)
    p.drawOn(c, left, y-h)
    y -= h + after

def section(label):
    global y
    y -= 8
    c.setStrokeColor(accent)
    c.setLineWidth(.65)
    c.line(left, y, right, y)
    y -= 15
    c.setFont("Helvetica-Bold", 10.4)
    c.setFillColor(accent)
    c.drawString(left, y, label)
    y -= 15

def role(name, period, copy):
    global y
    c.setFillColor(ink)
    c.setFont("Helvetica-Bold", 11.3)
    c.drawString(left, y, name)
    c.setFillColor(accent)
    c.setFont("Helvetica", 9.4)
    c.drawRightString(right, y, period)
    y -= 8
    for paragraph in copy:
        text(paragraph, 4)
    y -= 9

c.setFillColor(ink)
c.setFont("Helvetica-Bold", 26)
c.drawString(left, y, "Amr Ahmed Abdelhay")
y -= 23
c.setFillColor(accent)
c.setFont("Helvetica-Bold", 13)
c.drawString(left, y, "Digital Marketing Specialist")
y -= 18
text('Cairo, Egypt | <a href="mailto:amr743366@gmail.com" color="#076555">amr743366@gmail.com</a> | <a href="https://github.com/AmrAbdelhay" color="#076555">GitHub</a> | <a href="https://amr-abdelhay.vercel.app" color="#076555">Portfolio</a> | <a href="https://noga-home-store.nogahome.workers.dev/" color="#076555">Noga Store</a>', 3)

section("PROFILE")
text("Digital marketer with hands-on experience in Meta media buying, content writing, graphic design, video editing and e-commerce. I combine creative execution with campaign reporting and direct experience building a brand from launch to nationwide distribution.", 4)

section("EXPERIENCE")
role("Noga Home / Founder & Brand Growth Lead", "2025 - Present", [
    "Built the brand from its identity and social content to distribution across Egypt. Managed Meta ads, pricing, customer conversations and order coordination.",
    "Generated approximately <b>EGP 600K in total brand sales</b> with about <b>EGP 50K</b> in advertising spend and an estimated 600-700 orders.",
    "Across 26 Meta messaging campaigns, recorded <b>4,623 conversations</b> at an average cost of <b>EGP 3.87</b> (Aug 2025-Nov 2026). Designed and developed the online store and order management dashboard (in development)."
])
role("RS / Digital Marketing & Brand Growth Specialist", "Jul 2024 - Present", [
    "Worked as a media buyer on paid campaigns for financial accountant and tax workshops. Wrote campaign copy, designed social posts, photographed events, edited videos and prepared performance reports.",
    "Filmed and edited a student testimonial and wrote its caption. The reel reached <b>742K views (organic + paid)</b>. Wrote the caption for a cash flow workshop reel that reached <b>124K organic views</b>. Reported RS sales of <b>EGP 500K</b> with <b>EGP 50K</b> in ad spend (~10x sales to spend)."
])
role("Ninja / Content & E-commerce", "Selected work", [
    "Created brand content and built an e-commerce website using EasyOrder."
])
role("Aleem / Content & Social Media", "Selected work", [
    "Wrote educational and promotional content and designed social posts for a Saudi business-learning audience."
])
role("RS / Sales & Operations", "Feb - Jul 2024", [
    "Generated approximately <b>EGP 300K in sales</b> in three months, then handled customer operations, Odoo data entry and reporting."
])
section("EDUCATION & TOOLS")
text("<b>Modern Academy / Management Information Systems / 2020</b>", 4)
text("Meta Ads Manager, Meta Business Suite, Photoshop, Premiere Pro, CapCut, EasyOrder, Excel, Odoo, Flutter and GitHub.", 3)
section("CERTIFICATES & LANGUAGE")
text("Marketing / Web Design / Photoshop (issued by Adobe) / Flutter", 3)
text("English: A2 (CEFR, self-assessed)", 0)
assert y > 30, f"Content exceeds page: {y=}"
c.showPage()
c.save()
print(f"Created {OUT}; remaining bottom margin {y:.1f} pt")
