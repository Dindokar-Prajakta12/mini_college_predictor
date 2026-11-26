/**
 * Predicts eligible colleges based on the 4 eligibility rules:
 * 1. The college course equals the selected course.
 * 2. The candidate's rank is less than or equal to the college's closingRank. (Lower rank numbers are better).
 * 3. Preferred state is 'Any', or the college state equals the selected state.
 * 4. annualFee is less than or equal to the maximum annual fee.
 *
 * Sort order:
 * Eligible colleges are sorted by closingRank ascending.
 * If closing ranks tie, they are sorted by annualFee ascending.
 */
export function predictColleges(colleges, { course, examRank, preferredState, maxAnnualFee }) {
  const numericRank = Number(examRank);
  const numericFee = Number(maxAnnualFee);

  return colleges
    .filter((college) => {
      // Rule 1: Course check
      if (college.course !== course) {
        return false;
      }

      // Rule 2: Rank check (Candidate rank must be <= closing rank)
      if (numericRank > college.closingRank) {
        return false;
      }

      // Rule 3: State check
      if (preferredState !== "Any" && college.state !== preferredState) {
        return false;
      }

      // Rule 4: Fee check
      if (college.annualFee > numericFee) {
        return false;
      }

      return true;
    })
    .sort((a, b) => {
      // Sort by closingRank ascending
      if (a.closingRank !== b.closingRank) {
        return a.closingRank - b.closingRank;
      }
      // Tie breaker: sort by annualFee ascending
      return a.annualFee - b.annualFee;
    });
}

/**
 * Validates input values and returns an object with errors if any.
 */
export function validateInputs({ course, examRank, preferredState, maxAnnualFee }, availableStates = []) {
  const errors = {};

  // Course validation
  if (!course) {
    errors.course = "Please select a course (B.Tech or MBA).";
  } else if (!["B.Tech", "MBA"].includes(course)) {
    errors.course = "Course must be either B.Tech or MBA.";
  }

  // Exam Rank validation
  if (examRank === "" || examRank === null || examRank === undefined) {
    errors.examRank = "Exam rank is required.";
  } else {
    const rankNum = Number(examRank);
    if (!Number.isInteger(rankNum)) {
      errors.examRank = "Exam rank must be a whole number (integer).";
    } else if (rankNum < 1 || rankNum > 100000) {
      errors.examRank = "Exam rank must be between 1 and 100,000.";
    }
  }

  // Preferred State validation
  if (!preferredState) {
    errors.preferredState = "Please select a preferred state or 'Any'.";
  } else if (preferredState !== "Any" && availableStates.length > 0 && !availableStates.includes(preferredState)) {
    errors.preferredState = `State must be 'Any' or one of: ${availableStates.join(", ")}`;
  }

  // Maximum Annual Fee validation
  if (maxAnnualFee === "" || maxAnnualFee === null || maxAnnualFee === undefined) {
    errors.maxAnnualFee = "Maximum annual fee is required.";
  } else {
    const feeNum = Number(maxAnnualFee);
    if (isNaN(feeNum)) {
      errors.maxAnnualFee = "Annual fee must be a valid number.";
    } else if (feeNum <= 0) {
      errors.maxAnnualFee = "Maximum annual fee must be greater than ₹0.";
    } else if (feeNum > 10000000) {
      errors.maxAnnualFee = "Maximum annual fee cannot exceed ₹1,00,00,000.";
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

/**
 * Formats a number to Indian currency format (e.g. ₹1,80,000)
 */
export function formatINR(amount) {
  if (typeof amount !== "number" || isNaN(amount)) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(amount);
}

/**
 * Formats a number to Indian rank format (e.g. 12,000)
 */
export function formatRank(rank) {
  if (typeof rank !== "number" || isNaN(rank)) return "0";
  return new Intl.NumberFormat("en-IN").format(rank);
}
