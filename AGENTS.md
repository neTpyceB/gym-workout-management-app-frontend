# Frontend Agent Instructions

## Purpose

Persist project instructions for future AI and human contributors.

## Non-Negotiable Rules

- create a plan before implementing anything
- keep [`ROADMAP.md`](./ROADMAP.md) updated at all times
- implement only screenshot-defined scope
- do not add extra features
- keep code minimal and strict
- functionality must fully work or fail clearly

## Current Repository State

This repository contains the currently implemented frontend:

- screenshot-matched mandatory Google sign-up screen
- screenshot-matched post-login workout-management shell
- workout list backed by persisted backend data
- hamburger side menu mirroring the top navigation links
- auth session persistence after reload
- explicit logout action in the side menu
- empty placeholder views for the non-workout tabs
- working add-workout form with workout name, days, exercises, sets, reps, and description
- workout creation persisted per authenticated trainer
- auth state and JWT bootstrap
- Dockerized static web delivery
- validated unit, e2e, smoke, lint, and web build commands
