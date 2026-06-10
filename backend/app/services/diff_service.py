"""
Diff service — compares original and revised essay versions.
"""

import difflib
from loguru import logger


class DiffService:
    @staticmethod
    def compute_diff(original_text: str, revised_text: str) -> dict:
        """Compute a word-level diff between two essay texts."""
        orig_words = original_text.split()
        rev_words = revised_text.split()

        matcher = difflib.SequenceMatcher(None, orig_words, rev_words)

        added = []
        removed = []
        modified = []

        for tag, i1, i2, j1, j2 in matcher.get_opcodes():
            if tag == "replace":
                removed.extend(orig_words[i1:i2])
                added.extend(rev_words[j1:j2])
                modified.append({
                    "original": " ".join(orig_words[i1:i2]),
                    "revised": " ".join(rev_words[j1:j2]),
                })
            elif tag == "delete":
                removed.extend(orig_words[i1:i2])
            elif tag == "insert":
                added.extend(rev_words[j1:j2])

        return {
            "added_words": len(added),
            "removed_words": len(removed),
            "modifications": modified[:20],  # limit to first 20
            "similarity_ratio": round(matcher.ratio(), 3),
        }

    @staticmethod
    def compare_scores(original_result: dict, revised_result: dict) -> dict:
        """Compare per-criterion scores between two checks."""
        orig_criteria = {c["id"]: c for c in original_result.get("criteria", [])}
        rev_criteria = {c["id"]: c for c in revised_result.get("criteria", [])}

        comparisons = []
        total_delta = 0

        for cid in set(orig_criteria.keys()) | set(rev_criteria.keys()):
            orig_score = orig_criteria.get(cid, {}).get("score", 0)
            rev_score = rev_criteria.get(cid, {}).get("score", 0)
            delta = rev_score - orig_score
            total_delta += delta

            comparisons.append({
                "criterion_id": cid,
                "name": rev_criteria.get(cid, orig_criteria.get(cid, {})).get("name", cid),
                "original_score": orig_score,
                "revised_score": rev_score,
                "delta": delta,
                "improved": delta > 0,
            })

        return {
            "original_total": original_result.get("total_score", 0),
            "revised_total": revised_result.get("total_score", 0),
            "total_delta": total_delta,
            "per_criterion": comparisons,
            "improvements_count": sum(1 for c in comparisons if c["improved"]),
        }

    async def generate_diff_report(
        self,
        original_essay: dict,
        revised_text: str,
        revised_result: dict,
    ) -> dict:
        """Generate a comprehensive diff report."""
        text_diff = self.compute_diff(original_essay.get("text", ""), revised_text)
        score_comparison = self.compare_scores(
            original_essay.get("result", {}),
            revised_result,
        )

        fixed_errors = []
        remaining_errors = []

        orig_errors = original_essay.get("result", {}).get("error_details", [])
        rev_errors = revised_result.get("error_details", [])

        orig_error_texts = {e.get("text", "") for e in orig_errors}
        rev_error_texts = {e.get("text", "") for e in rev_errors}

        for err in orig_errors:
            if err.get("text") not in rev_error_texts:
                fixed_errors.append(err)
            else:
                remaining_errors.append(err)

        for err in rev_errors:
            if err.get("text") not in orig_error_texts:
                remaining_errors.append(err)

        return {
            "text_changes": text_diff,
            "score_comparison": score_comparison,
            "errors_fixed": len(fixed_errors),
            "errors_remaining": len(remaining_errors),
            "fixed_errors": fixed_errors,
            "remaining_errors": remaining_errors,
            "summary": (
                f"Исправлено {len(fixed_errors)} из {len(orig_errors)} ошибок. "
                f"Общий балл: {score_comparison['original_total']} -> "
                f"{score_comparison['revised_total']} "
                f"({'+' if score_comparison['total_delta'] >= 0 else ''}"
                f"{score_comparison['total_delta']})"
            ),
        }
