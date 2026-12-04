"""Phase 3 summative analysis: time on task, completion, errors, SEQ, and SUS.

Inputs (in data/):
  task_log.csv          one row per participant x system x task (fill in after each session)
  sus_responses.csv     participant_id like P01-PROTO or P01-EWEBER, then Q1..Q10 (1 to 5)
  sus_exports/*.csv     optional: CSVs downloaded from the Lab 05 SUS survey (same columns)
  phase1_baseline.csv   Phase 1 contextual inquiry numbers (P1 and P2)

Outputs (in results/): CSV tables, results.md (tables for the report), and charts.
Run: python3 analyze.py
"""
import csv, glob, math, pathlib, statistics as st
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

HERE = pathlib.Path(__file__).parent
DATA, OUT = HERE / "data", HERE / "results"
OUT.mkdir(exist_ok=True)
SYSTEMS = ["eWeber", "Prototype"]
TASKS = {"T1": "T1: Get a Tue/Thu seat in CS 4110", "T2": "T2: Drop ENGL 1010"}
COLORS = {"eWeber": "#77737f", "Prototype": "#492365"}


# ---------------------------------------------------------------- SUS
def sus_score(r):
    """Standard Brooke (1996) scoring: odd items (r - 1), even items (5 - r), sum x 2.5."""
    assert len(r) == 10 and all(1 <= x <= 5 for x in r), r
    contrib = [(x - 1) if i % 2 == 0 else (5 - x) for i, x in enumerate(r)]
    return sum(contrib) * 2.5, contrib

def grade(s):
    for cut, g in [(84.1, "A+"), (80.8, "A"), (78.9, "A-"), (77.2, "B+"), (74.1, "B"), (72.6, "B-"),
                   (71.1, "C+"), (65.0, "C"), (62.7, "C-"), (51.7, "D")]:
        if s >= cut: return g
    return "F"

def adjective(s):
    for cut, a in [(84.1, "Excellent"), (72.6, "Good"), (51.7, "OK"), (25, "Poor")]:
        if s >= cut: return a
    return "Worst imaginable"

def percentile(s):  # normal approximation of the Sauro and Lewis database (mean 68, SD 12.5)
    return max(1, min(99, round(50 * (1 + math.erf((s - 68) / (12.5 * math.sqrt(2)))))))

def acceptability(s):
    return "Acceptable" if s >= 70 else "Marginal" if s >= 50 else "Not acceptable"

def t_crit(df):  # two sided 95%
    table = {1: 12.706, 2: 4.303, 3: 3.182, 4: 2.776, 5: 2.571, 6: 2.447, 7: 2.365, 8: 2.306, 9: 2.262, 10: 2.228}
    return table.get(df, 1.96)

def ci95(vals):
    if len(vals) < 2: return None
    h = t_crit(len(vals) - 1) * st.stdev(vals) / math.sqrt(len(vals))
    return (st.mean(vals) - h, st.mean(vals) + h)

def load_sus():
    rows = {}
    files = [DATA / "sus_responses.csv"] + sorted(glob.glob(str(DATA / "sus_exports" / "*.csv")))
    for f in files:
        f = pathlib.Path(f)
        if not f.exists(): continue
        for r in csv.DictReader(open(f, encoding="utf-8-sig")):
            pid = (r.get("participant_id") or "").strip().upper()
            vals = [(r.get(f"Q{i}") or "").strip() for i in range(1, 11)]
            if not pid or any(v == "" for v in vals): continue
            part, _, sys_code = pid.partition("-")
            system = {"PROTO": "Prototype", "PROTOTYPE": "Prototype", "NEW": "Prototype",
                      "EWEBER": "eWeber", "EWEB": "eWeber", "OLD": "eWeber"}.get(sys_code, "Prototype")
            rows[(part, system)] = [int(float(v)) for v in vals]
    out = []
    for (part, system), r in sorted(rows.items()):
        s, c = sus_score(r)
        out.append({"Participant_ID": part, "System": system, **{f"Q{i+1}": r[i] for i in range(10)},
                    **{f"C{i+1}": c[i] for i in range(10)}, "Contribution_Sum": sum(c), "SUS": s,
                    "Grade": grade(s), "Adjective": adjective(s), "Percentile": percentile(s)})
    return out


# ---------------------------------------------------------------- tasks
def num(v):
    v = (v or "").strip()
    return float(v) if v else None

def load_tasks():
    rows = []
    for r in csv.DictReader(open(DATA / "task_log.csv", encoding="utf-8-sig")):
        t, s = num(r["Task_Completion_Time_sec"]), num(r["Task_Success"])
        if t is None or s is None: continue
        errs = [num(r[k]) or 0 for k in ("Nav_Missteps", "Dead_Clicks", "Input_Errors")]
        rows.append({"pid": r["Participant_ID"], "system": r["System"], "task": r["Task_ID"], "time": t,
                     "success": int(s), "assisted": int(num(r["Assisted"]) or 0), "nav": errs[0], "dead": errs[1],
                     "input": errs[2], "errors": sum(errs), "seq": num(r["SEQ_Rating"])})
    return rows

def task_summary(rows):
    out = []
    for system in SYSTEMS:
        for task in TASKS:
            g = [r for r in rows if r["system"] == system and r["task"] == task]
            if not g: continue
            times_ok = [r["time"] for r in g if r["success"]]
            seqs = [r["seq"] for r in g if r["seq"] is not None]
            out.append({
                "System": system, "Task": task, "n": len(g),
                "Completion_Rate": sum(r["success"] for r in g) / len(g),
                "Unassisted_Completion_Rate": sum(1 for r in g if r["success"] and not r["assisted"]) / len(g),
                "Mean_Time_sec": st.mean(r["time"] for r in g),
                "Median_Time_sec": st.median(r["time"] for r in g),
                "Mean_Time_Successful_sec": st.mean(times_ok) if times_ok else None,
                "Geo_Mean_Time_Successful_sec": math.exp(st.mean(math.log(t) for t in times_ok)) if times_ok else None,
                "SD_Time_sec": st.stdev([r["time"] for r in g]) if len(g) > 1 else None,
                "Total_Errors": sum(r["errors"] for r in g),
                "Mean_Errors": st.mean(r["errors"] for r in g),
                "Nav_Missteps": sum(r["nav"] for r in g), "Dead_Clicks": sum(r["dead"] for r in g),
                "Input_Errors": sum(r["input"] for r in g),
                "Mean_SEQ": st.mean(seqs) if seqs else None,
            })
    return out


def fmt(v, d=1, pct=False):
    if v is None: return "n/a"
    return f"{v*100:.0f}%" if pct else f"{v:.{d}f}"


def write_csv(path, rows):
    if not rows: return
    with open(path, "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)


def main():
    sus = load_sus()
    tasks = load_tasks()
    summ = task_summary(tasks)
    write_csv(OUT / "sus_scores.csv", sus)
    write_csv(OUT / "task_metrics.csv", summ)
    md = ["# Phase 3 Summative Results", "", "Generated by `analyze.py` from the files in `data/`. Do not edit by hand.", ""]

    # ---- SUS
    sus_sum = []
    for system in SYSTEMS:
        vals = [r["SUS"] for r in sus if r["System"] == system]
        if not vals: continue
        m = st.mean(vals); ci = ci95(vals)
        if ci: ci = (max(0.0, ci[0]), min(100.0, ci[1]))  # SUS can't go outside 0 to 100
        sus_sum.append({"System": system, "n": len(vals), "Mean_SUS": m, "SD": st.stdev(vals) if len(vals) > 1 else None,
                        "Min": min(vals), "Max": max(vals), "CI95_Low": ci[0] if ci else None, "CI95_High": ci[1] if ci else None,
                        "Grade": grade(m), "Adjective": adjective(m), "Percentile": percentile(m), "Acceptability": acceptability(m)})
    write_csv(OUT / "sus_summary.csv", sus_sum)

    md += ["## SUS by participant", "", "| Participant | System | Q1 | Q2 | Q3 | Q4 | Q5 | Q6 | Q7 | Q8 | Q9 | Q10 | Sum of contributions | SUS |",
           "|---|---|---|---|---|---|---|---|---|---|---|---|---|---|"]
    for r in sus:
        md.append(f"| {r['Participant_ID']} | {r['System']} | " + " | ".join(str(r[f'Q{i}']) for i in range(1, 11)) +
                  f" | {r['Contribution_Sum']} | {r['SUS']:.1f} |")
    md += ["", "## SUS summary", "", "| System | n | Mean SUS | SD | 95% CI | Grade | Adjective | Percentile | Acceptability |",
           "|---|---|---|---|---|---|---|---|---|"]
    for s in sus_sum:
        ci = f"{s['CI95_Low']:.1f} to {s['CI95_High']:.1f}" if s["CI95_Low"] is not None else "n/a"
        md.append(f"| {s['System']} | {s['n']} | {s['Mean_SUS']:.1f} | {fmt(s['SD'])} | {ci} | {s['Grade']} | {s['Adjective']} | {s['Percentile']} | {s['Acceptability']} |")

    # paired comparison when both systems were rated by the same people
    pairs = {}
    for r in sus: pairs.setdefault(r["Participant_ID"], {})[r["System"]] = r["SUS"]
    diffs = [(p, v["Prototype"] - v["eWeber"]) for p, v in sorted(pairs.items()) if "Prototype" in v and "eWeber" in v]
    paired = None
    if len(diffs) >= 2:
        d = [x for _, x in diffs]
        sd = st.stdev(d)
        tval = st.mean(d) / (sd / math.sqrt(len(d))) if sd else float("inf")
        ci = ci95(d)
        try:
            from scipy import stats
            p = stats.ttest_rel([pairs[k]["Prototype"] for k, _ in diffs], [pairs[k]["eWeber"] for k, _ in diffs]).pvalue
        except Exception:
            p = None
        paired = {"n": len(d), "mean_diff": st.mean(d), "sd": sd, "t": tval, "p": p, "ci": ci}
        md += ["", "## Paired SUS comparison (same participants rated both systems)", "",
               "| Participant | eWeber SUS | Prototype SUS | Change |", "|---|---|---|---|"]
        for pid, x in diffs:
            md.append(f"| {pid} | {pairs[pid]['eWeber']:.1f} | {pairs[pid]['Prototype']:.1f} | {x:+.1f} |")
        md += ["", f"Mean change **{paired['mean_diff']:+.1f} points** (SD {sd:.1f}, 95% CI {ci[0]:+.1f} to {ci[1]:+.1f}), "
               f"paired t({len(d)-1}) = {tval:.2f}" + ((", p < .001" if p < 0.001 else f", p = {p:.3f}") if p is not None else "") + "."]

    # ---- tasks
    md += ["", "## Task performance", "",
           "| System | Task | n | Completion | Unassisted | Mean time (s) | Median time (s) | Geo mean, successful (s) | Total errors | Errors per participant | Mean SEQ (1 to 7) |",
           "|---|---|---|---|---|---|---|---|---|---|---|"]
    for s in summ:
        md.append(f"| {s['System']} | {s['Task']} | {s['n']} | {fmt(s['Completion_Rate'], pct=True)} | {fmt(s['Unassisted_Completion_Rate'], pct=True)} | "
                  f"{fmt(s['Mean_Time_sec'])} | {fmt(s['Median_Time_sec'])} | {fmt(s['Geo_Mean_Time_Successful_sec'])} | "
                  f"{s['Total_Errors']:.0f} | {fmt(s['Mean_Errors'])} | {fmt(s['Mean_SEQ'])} |")
    md += ["", "### Errors by type", "", "| System | Task | Navigational missteps | Dead clicks | Input errors |", "|---|---|---|---|---|"]
    for s in summ:
        md.append(f"| {s['System']} | {s['Task']} | {s['Nav_Missteps']:.0f} | {s['Dead_Clicks']:.0f} | {s['Input_Errors']:.0f} |")
    md += ["", "### Raw task log", "", "| Participant | System | Task | Time (s) | Success | Assisted | Errors | SEQ |", "|---|---|---|---|---|---|---|---|"]
    for r in sorted(tasks, key=lambda r: (r["pid"], r["system"], r["task"])):
        md.append(f"| {r['pid']} | {r['system']} | {r['task']} | {r['time']:.0f} | {r['success']} | {r['assisted']} | {r['errors']:.0f} | {fmt(r['seq'], 0)} |")

    # ---- Phase 1 baseline
    base = list(csv.DictReader(open(DATA / "phase1_baseline.csv", encoding="utf-8-sig")))
    b2 = [r for r in base if r["Task_ID"] == "T2"]
    md += ["", "## Phase 1 diagnostic baseline (contextual inquiry, live eWeber)", "",
           "| Participant | Task | Time (s) | Completed | Assisted | Ease (1 to 5) |", "|---|---|---|---|---|---|"]
    for r in base:
        md.append(f"| {r['Participant_ID']} | {r['Task']} | {r['Time_sec'] or 'not timed'} | {'Yes' if r['Task_Success']=='1' else 'No'} | {'Yes' if r['Assisted']=='1' else 'No'} | {r['Ease_1to5']} |")
    done = [r for r in base if r["Task_Success"] == "1"]
    unassisted = [r for r in done if r["Assisted"] == "0"]
    md += ["", f"Phase 1 unassisted completion: {len(unassisted)} of {len(base)} tasks. "
           f"Choosing a section that fits a schedule (the closest match to Phase 3 T1) took a mean of "
           f"{st.mean(float(r['Time_sec']) for r in b2):.0f} s."]

    (OUT / "results.md").write_text("\n".join(md) + "\n")

    # ---- charts
    plt.rcParams.update({"font.size": 11, "axes.spines.top": False, "axes.spines.right": False})
    if sus_sum:
        fig, ax = plt.subplots(figsize=(6.5, 4))
        for i, s in enumerate(sus_sum):
            vals = [r["SUS"] for r in sus if r["System"] == s["System"]]
            ax.bar(i, s["Mean_SUS"], color=COLORS[s["System"]], width=0.55)
            if s["CI95_Low"] is not None:
                ax.errorbar(i, s["Mean_SUS"], yerr=[[s["Mean_SUS"] - s["CI95_Low"]], [s["CI95_High"] - s["Mean_SUS"]]], color="#1c1a22", capsize=6)
            ax.scatter([i + 0.33] * len(vals), vals, color="#1c1a22", s=18, zorder=3)
            ax.text(i, 3, f"{s['Mean_SUS']:.1f}\n{s['Adjective']}", ha="center", color="white", fontweight="bold")
        for p, v in pairs.items():
            if "Prototype" in v and "eWeber" in v and len(sus_sum) == 2:
                ax.plot([0.33, 1.33], [v["eWeber"], v["Prototype"]], color="#cfccd6", zorder=2)
        ax.axhline(68, ls="--", color="#0e6475"); ax.text(-0.42, 70, "Average SUS (68)", color="#0e6475", ha="left", fontsize=9)
        ax.set_xticks(range(len(sus_sum)), [s["System"] for s in sus_sum]); ax.set_ylim(0, 100); ax.set_ylabel("SUS score (0 to 100)")
        ax.set_title("System Usability Scale: mean, 95% CI, and each participant")
        fig.tight_layout(); fig.savefig(OUT / "chart_sus.png", dpi=200); plt.close(fig)
    if summ:
        fig, axes = plt.subplots(1, 2, figsize=(9, 3.8))
        for ax, key, label in [(axes[0], "Mean_Time_sec", "Mean time on task (s)"), (axes[1], "Mean_Errors", "Errors per participant")]:
            xs = list(TASKS)
            present = [s for s in SYSTEMS if any(x["System"] == s for x in summ)]
            w = 0.8 / len(present)
            for j, system in enumerate(present):
                ys = [next((x[key] for x in summ if x["System"] == system and x["Task"] == t), 0) for t in xs]
                bars = ax.bar([i + (j - (len(present) - 1) / 2) * w for i in range(len(xs))], ys, w, color=COLORS[system], label=system)
                ax.bar_label(bars, fmt="%.1f" if key == "Mean_Errors" else "%.0f", fontsize=9)
            ax.set_xticks(range(len(xs)), xs); ax.set_title(label)
        axes[0].legend(frameon=False)
        fig.tight_layout(); fig.savefig(OUT / "chart_tasks.png", dpi=200); plt.close(fig)

    print((OUT / "results.md").read_text())


if __name__ == "__main__":
    main()
