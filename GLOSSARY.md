# School Evaluation System

Students evaluate subject teachers and facilities each session; QA reviews the resulting **Submissions** and their aggregated reports.

## Language

**Teacher Evaluation**:
An evaluation kind where a student rates one subject teacher for a session and writes that teacher's **Strengths** and **Recommendations**.

**Facility Evaluation**:
An evaluation kind where a student rates one facility for a session and writes a **Comment** about it.

**Submission**:
One student's completed evaluation of one teacher or one facility in one session. A teacher **Submission** carries **Strengths** and **Recommendations**; a facility **Submission** carries a **Comment**.
_Avoid_: Response, entry

**Strengths**:
The free text a student writes about what a teacher does well, captured once for the whole teacher evaluation.
_Avoid_: Positive feedback, derived strengths (averages from ratings are not Strengths)

**Recommendations**:
The free text a student writes about what a teacher should improve or keep doing differently, captured once for the whole teacher evaluation.
_Avoid_: Suggestions for improvement (use Recommendations), derived recommendations

**Comment**:
The free text a student writes about one facility evaluation, captured once per facility.
_Avoid_: Facility strengths/recommendations (facilities have no Strengths or Recommendations)
