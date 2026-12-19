"""Read the actual exported font resources and glyph origins independently."""
import json, sys
import fitz

screen = json.load(open(sys.argv[1], encoding="utf-8"))
pdf = fitz.open(sys.argv[2])
assert len(pdf) == screen["pages"], (len(pdf), screen["pages"])
assert screen["runs"], "No continuation to compare"
for run in screen["runs"]:
    page = pdf[run["page"]]
    chars = []
    for span in page.get_texttrace():
        for code, glyph, origin, bbox in span["chars"]:
            if abs(origin[1] - run["y"]) <= .4:
                chars.append((origin[0], chr(code), span))
    chars.sort(key=lambda c: c[0])
    text = "".join(c[1] for c in chars)
    label = run["text"].rstrip()
    index = text.find(label)
    assert index >= 0, (label, text, run)
    matched = chars[index:index + len(label)]
    assert abs(matched[0][0] - run["x"]) <= .4, (matched[0][0], run["x"])
    for x, char, span in matched:
        assert max(abs(c) for c in span["color"]) < .001, span
        assert abs(span["size"] - 12) < .001, span
        assert "courierprime" in span["font"].lower(), span
        assert "bold" in span["font"].lower() and "italic" not in span["font"].lower(), span
    resources = page.get_fonts(full=True)
    assert resources and all(pdf.extract_font(item[0])[3] for item in resources), resources
for page_no in {run["page"] for run in screen["runs"]}:
    last_heading = max(run["y"] for run in screen["runs"] if run["page"] == page_no)
    body = [c[2][1] for span in pdf[page_no].get_texttrace()
            if "bold" not in span["font"].lower()
            for c in span["chars"] if c[2][1] > 50]
    assert body and min(body) >= last_heading + 10.5, (page_no, last_heading, min(body) if body else None)
print(json.dumps({"pages": len(pdf), "continuationRuns": len(screen["runs"]), "font": "embedded Courier Prime Bold 12 pt", "geometryTolerancePt": .4}))
