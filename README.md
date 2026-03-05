<div align="center">

# Advancing STEM Education via AI-Generated Games

Design, build, validate, and evaluate a series of STEM learning games in which AI supports game creation and
iteration, while the games themselves are designed to promote conceptual understanding and reasoning. The games
will include real-time access to the sensors in smartphones and provide active feedback. The games will be hosted in a
responsive web app providing selection of a growing series of mini-games. The broader goal is to demonstrate a
“learning-by-building” approach, where developing and refining such games can be integrated into STEM courses as a
mechanism for learning new topics. The idea is to create a number of games that can be run from a central web
application (game center).

</div>

## Overview

**Problem**: Students and educators face the challenge of integrating AI tools in ways that enhance STEM learning without replacing critical thinking. Finding strategies that utilize AI for learning STEM effectively is a pressing issue in today’s world.

**Motivation**: Integrating AI into Game-Based Learning offers a way to strengthen STEM education by promoting active, personalized, and adaptive learning experiences.

### Team Members & Roles
**Abdurrahman Raza**
- Technical Lead
- Full Stack Developer

**Matthew Kum**
- Team Coordinator
- Back-End Developer

**Tai Le**
- Front-end developer
- Backend developer

**Bryanna Gonzalez**
- Frontend Developer
- System Designer

**Daniel Ordaz**
- Devops Engineer
- Full Stack Developer

### Goals

To see how effective game based learning is for STEM by creating a learning platform hosting multiple AI-driven games spanning different STEM topics

### Features

**Required** 
- [ ] Games must educate a player in a STEM topic 
- [ ] A subset of games must contain an AI component 
- [ ] Games must be web compatible 
- [ ] Games must be hosted on a central hub

**Bonus**
- [ ] Integration of phone sensors in gameplay 
- [ ] Engagement metrics (number visits, average playtime, etc.) for educators to track student learning 
- [ ] Non-web releases of games

### Software Stack / Technologies Used

**Website** 
- Front-End: HTML, JavaScript, CSS for largely static pages 
- APIs: LLMs and other tools to drive gameplay 
- Back-End: Node.js to handle game info and LLM APIs 
- Database: SQLite, store game metadata / searching 

**Games** 
- HTML/CSS (Simple Games) Optional individual JavaScript scripts 
- Unity Game Engine (Web Build) C#, JSLib (JavaScript plugins) 
- Godot Game Engine (Web Build) GDScript 
- Use website back-end for API access

## Quickstart

Summary for developers with links to setup, build, test instructions in wiki or docs.

### Instructions

1. Click "Use this template" on GitHub to create your private repository.
2. Clone your repo locally.
3. Fill in the metadata table above.
4. Create an initial branch (e.g., `setup`), never commit directly to `main` (unless instructed).
5. Open an Issue for each lab / feature before starting work.
6. Use Pull Requests to merge changes (each PR should reference at least one Issue).

## Structure

Include: what constitutes passing (e.g., all tests green, coverage threshold).

## Coding & Collaboration Conventions

- Use semantic commit messages (see `CONTRIBUTING.md` for full details).
- Open an Issue for every distinct unit of work (lab task, feature, bug, refactor, research).
- Create branches from `main` named after the Issue: `<type>/short-kebab` (e.g., `feat/scheduler-phase1`).
- Commit changes incrementally with semantic commit messages.
- Open a Pull Request early (draft) and link the Issue.
- Request peer review (if required) before merging.
- Squash merge or rebase to keep `main` linear (unless told otherwise).
