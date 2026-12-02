# Phase 3 Summative Usability Testing

This folder holds the summative test plan, the raw data, and the analysis for the Phase 3 prototype. The session uses the protocol from Lab 05 ([HCI-Lab05-Usability-SUS](https://github.com/Kaden-13/HCI-Lab05-Usability-SUS)): the same consent script, think aloud instructions, prompt bank, task cards, SEQ question, and SUS survey.

## Study design

* **Participants:** 3 to 5 Weber State students (or incoming students), 18 or older, screened with the Lab 05 screener. New people if possible, not the Phase 1 or Phase 2 participants.
* **Within subjects:** each participant does both tasks on the **current eWeber Register for Classes** and on the **Phase 3 prototype**, then fills out one SUS for each. This gives a same person before and after comparison, which the Phase 1 data can't (Phase 1 had no SUS).
* **Counterbalanced:** odd participants (P01, P03, P05) use the prototype first, even participants (P02, P04) use eWeber first. Task order inside each system follows Lab 05 (odd: T1 then T2; even: T2 then T1). The order for each person is already filled in `data/task_log.csv`.
* **Length:** about 35 minutes.

| Task | Card wording (from Lab 05) | Success on the prototype | Success on eWeber (safe version) |
|---|---|---|---|
| T1 | Get a seat in Software Engineering (CS 4110) on Tuesdays and Thursdays with space available | CS 4110 section 003 shows **Registered** on the results page | A Tue/Thu section with open seats is chosen and the participant reaches the final submit step. Moderator says "Stop there" |
| T2 | Make it so ENGL 1010 is no longer part of your schedule | ENGL 1010 is gone from Registered after confirming the drop | Participant reaches the drop action and its confirmation for a class in their cart or schedule. Moderator says "Stop there" and **nothing is submitted** |

> **eWeber safety rule:** never submit a real add or drop. If the participant doesn't have ENGL 1010, tell them before starting T2 on eWeber: "Pretend the class you'd drop is [one of their own classes]. Go as far as you would to drop it, and I'll stop you before anything changes." Check their real schedule together during the debrief.

## Session checklist

1. Open the prototype: https://kaden-13.github.io/Contextual-Research/phase3_prototype/ . Open **Prototype controls** in the footer, select **Reset for next participant**, and type the participant code (P01).
2. Read the Lab 05 consent and think aloud script. Do the practice task.
3. Run the first system. For each task: read the card, say "Begin," start the stopwatch, stop at "Done," the give up, or 300 seconds. Ask the SEQ (1 to 7). Tally errors on paper:
   * **Nav misstep:** opened a page, panel, or menu off the success path and had to back out
   * **Dead click:** clicked something that isn't interactive or did nothing
   * **Input error:** wrong value typed or picked, or a validation message appeared
4. Open the SUS survey (https://kaden-13.github.io/HCI-Lab05-Usability-SUS/). Participant ID: **P01-EWEBER** or **P01-PROTO** depending on which system they just used. Step away while they fill it in.
5. Run the second system the same way, then the second SUS.
6. Debrief. On the prototype, select **Download session log (CSV)** and save it to `data/session_logs/`.

## Entering the data

* `data/task_log.csv`: one row per participant, system, and task (already laid out). Fill in `Task_Completion_Time_sec`, `Task_Success` (1 or 0), `Assisted` (1 if an A1 or A2 prompt was used), the three error counts, `SEQ_Rating`, and short notes.
  * **Success is binary:** 1 = reached the success state, 0 = failed, gave up, or timed out. An assisted completion is still a 1, and `Assisted` = 1 marks it, so the report can show both the completion rate and the unassisted rate.
* `data/sus_responses.csv`: copy each person's 10 answers (1 to 5), or drop the CSV the survey downloads into `data/sus_exports/`.
* `data/phase1_baseline.csv`: already filled in from the Phase 1 raw notes.

Then run:

```
pip install matplotlib scipy
python3 analyze.py
```

It writes `results/results.md` (all tables for the report), `results/sus_scores.csv`, `results/sus_summary.csv`, `results/task_metrics.csv`, and two charts.

## How SUS is scored

Each answer is 1 (Strongly Disagree) to 5 (Strongly Agree).

```
Odd items (1, 3, 5, 7, 9):   contribution = answer - 1
Even items (2, 4, 6, 8, 10): contribution = 5 - answer
SUS = (sum of the 10 contributions) x 2.5        -> 0 to 100
```

Example: answering 3 to everything gives 2 per item, 20 total, and a SUS of 50. The script also reports the Sauro and Lewis curved grade, percentile (average is 68, which is the 50th percentile), and adjective rating.

## Privacy

Participants are identified only by code. No names, student IDs, or real schedules go in this folder. Screen recordings (if any) stay off GitHub, as in Lab 05.
