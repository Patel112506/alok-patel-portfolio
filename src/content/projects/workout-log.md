---
title: Workout Log Component
summary: "A Java software component for my CSE 2231 (Software II) portfolio project that tracks the total reps done for each exercise (for example, squat → 45 reps), built in layers from interfaces to a tested implementation."
category: academic
status: completed
tech: [Java, JUnit, Checkstyle]
tags: [Java, OOP, Testing]
detailPage: true
order: 4
links:
  github: https://github.com/Patel112506/workout-log
media:
  - kind: image
    src: /images/projects/workout-log-cover.jpg
    alt: "Illustration: Java code using a WorkoutLog to log squat sets and total 45 reps"
---

A `WorkoutLog` keeps track of the total reps done for each exercise. I designed and built it across a six-part portfolio project for CSE 2231 (Software II), following the course's layered component design.

### What's in it

- **Interfaces.** `WorkoutLogKernel` defines the kernel methods (`logSet`, `removeExercise`, `anyExercise`, `hasExercise`, `size`). `WorkoutLog` adds secondary methods (`repsFor`, `totalReps`, `mostTrainedExercise`, `combine`, `isEmpty`).
- **Abstract class.** `WorkoutLogSecondary` implements the secondary methods plus `toString`, `equals` and `hashCode`, built only on the kernel methods.
- **Kernel implementation.** `WorkoutLog1L` implements the kernel and Standard methods on a `Map<String, Integer>`, with a documented convention and correspondence.
- **Tests.** JUnit suites for the constructor, kernel and Standard methods (`WorkoutLog1LTest`) and for the secondary and common methods (`WorkoutLogTest`).
- **Use cases.** `WeeklyWorkoutSummary` combines daily logs into a weekly summary. `RepGoalTracker` uses two WorkoutLogs as its representation to track monthly rep goals with progress bars.
- **Write-ups.** Six documents covering component brainstorming (three gym component designs), the proof of concept, the kernel and enhanced interfaces, the abstract class, the kernel implementation, and the finishing touches (testing, use cases and reflection).

### Revisions

After instructor feedback, I improved the kernel and method contracts, restructured the tests to use `createFromArgs` with zero, one and many-element cases, and cleared all Checkstyle warnings across every Java file.
