// ─── Hijb (Blocking) Rules ────────────────────────────────────────────────────
// Implements exclusion rules: who blocks whom from inheriting.
// Returns a set of blocked heir types given the present heirs.

import type { HeirType, Madhab } from "./inheritanceTypes";

export interface HijbResult {
  blocked: HeirType;
  reason: string;
}

/**
 * Returns which heirs are blocked (fully excluded) given the set of present heirs.
 * These are the standard Sunni hijb rules shared across all 4 madhahib,
 * with madhhab-specific overrides noted.
 */
export function computeHijb(
  presentHeirs: Set<HeirType>,
  madhab: Madhab,
): HijbResult[] {
  const blocked: HijbResult[] = [];

  const has = (h: HeirType) => presentHeirs.has(h);

  // ── Grandfather blocked by Father ──────────────────────────────────────────
  if (has("grandfather") && has("father")) {
    blocked.push({
      blocked: "grandfather",
      reason: "Grandfather is blocked by the presence of the Father (closer male ascendant).",
    });
  }

  // ── Paternal grandmother blocked by Father (all madhahib) ──────────────────
  if (has("grandmother_paternal") && has("father")) {
    blocked.push({
      blocked: "grandmother_paternal",
      reason: "Paternal grandmother is blocked by the Father.",
    });
  }

  // ── Maternal grandmother blocked by Mother ─────────────────────────────────
  if (has("grandmother_maternal") && has("mother")) {
    blocked.push({
      blocked: "grandmother_maternal",
      reason: "Maternal grandmother is blocked by the Mother.",
    });
  }

  // ── Full siblings blocked by Son, Daughter (with son), or Father ───────────
  // Note: Daughters alone do NOT block full siblings in Hanafi/Maliki/Shafi'i/Hanbali
  // but sons do. Father blocks full siblings.
  const hasSon = has("son");
  const hasFather = has("father");
  const hasGrandfather = has("grandfather") && !hasFather; // grandfather acts as father when father absent

  if (hasSon || hasFather) {
    if (has("full_brother")) {
      blocked.push({
        blocked: "full_brother",
        reason: hasSon
          ? "Full brother is blocked by the Son (agnatic descendant)."
          : "Full brother is blocked by the Father.",
      });
    }
    if (has("full_sister")) {
      // Full sisters are blocked by son or father ONLY if no full brother present
      // (they can become asaba with full brother)
      if (!has("full_brother")) {
        blocked.push({
          blocked: "full_sister",
          reason: hasSon
            ? "Full sister is blocked by the Son."
            : "Full sister is blocked by the Father.",
        });
      }
    }
  }

  // ── Paternal half-siblings blocked by Son, Father, or Full Brother ─────────
  const fullBrotherPresent = has("full_brother") && !isBlocked("full_brother", blocked);
  if (hasSon || hasFather || fullBrotherPresent || hasGrandfather) {
    if (has("paternal_half_brother")) {
      const reason = hasSon
        ? "Paternal half-brother blocked by Son."
        : hasFather
          ? "Paternal half-brother blocked by Father."
          : fullBrotherPresent
            ? "Paternal half-brother blocked by Full Brother."
            : "Paternal half-brother blocked by Grandfather (acting as father).";
      blocked.push({ blocked: "paternal_half_brother", reason });
    }
    if (has("paternal_half_sister")) {
      if (!has("paternal_half_brother")) {
        const reason = hasSon
          ? "Paternal half-sister blocked by Son."
          : hasFather
            ? "Paternal half-sister blocked by Father."
            : fullBrotherPresent
              ? "Paternal half-sister blocked by Full Brother."
              : "Paternal half-sister blocked by Grandfather.";
        blocked.push({ blocked: "paternal_half_sister", reason });
      }
    }
  }

  // ── Maternal half-siblings blocked by Son, Daughter, Father, or Grandfather ─
  // (uterine siblings — they inherit 1/6 or 1/3 only when no children or father)
  if (hasSon || has("daughter") || hasFather || hasGrandfather) {
    if (has("maternal_half_brother")) {
      blocked.push({
        blocked: "maternal_half_brother",
        reason: "Maternal half-brother is blocked by children or father/grandfather.",
      });
    }
    if (has("maternal_half_sister")) {
      blocked.push({
        blocked: "maternal_half_sister",
        reason: "Maternal half-sister is blocked by children or father/grandfather.",
      });
    }
  }

  // ── Madhhab-specific: Grandfather and full siblings ────────────────────────
  // In Hanafi: grandfather does NOT block full siblings (they share)
  // In Maliki/Shafi'i/Hanbali: grandfather blocks full siblings
  if (madhab !== "hanafi" && hasGrandfather) {
    if (has("full_brother") && !isBlocked("full_brother", blocked)) {
      blocked.push({
        blocked: "full_brother",
        reason: `Full brother is blocked by Grandfather (${madhab} position).`,
      });
    }
    if (has("full_sister") && !isBlocked("full_sister", blocked)) {
      blocked.push({
        blocked: "full_sister",
        reason: `Full sister is blocked by Grandfather (${madhab} position).`,
      });
    }
    if (has("paternal_half_brother") && !isBlocked("paternal_half_brother", blocked)) {
      blocked.push({
        blocked: "paternal_half_brother",
        reason: `Paternal half-brother blocked by Grandfather (${madhab} position).`,
      });
    }
    if (has("paternal_half_sister") && !isBlocked("paternal_half_sister", blocked)) {
      blocked.push({
        blocked: "paternal_half_sister",
        reason: `Paternal half-sister blocked by Grandfather (${madhab} position).`,
      });
    }
  }

  return blocked;
}

function isBlocked(heir: HeirType, blocked: HijbResult[]): boolean {
  return blocked.some((b) => b.blocked === heir);
}
