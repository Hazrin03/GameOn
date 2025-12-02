# GameOn Feature Specifications

## Overview
This directory contains the lightweight technical and UX specifications for the GameOn platform. It is structured to guide Large Language Models (LLMs) and Developers in implementing features with a "UX-First" approach.

## Directory Structure
- **/features**: Contains the breakdown of work.
  - **[Feature]**: High-level business capability.
    - **[Epic]**: A major deliverable or flow.
      - **[Story]**: A specific increment of value.
        - `story-spec.md`: The functional, non-functional, and UX requirements.
        - `/story-images`: Folder for specific mockups/references.
      - `/epic-images`: Folder for high-level flows or wireframes.
- **/pm-notes**: Contains the Master PRD and raw product thoughts.

## For the LLM / Developer
1.  **UX is Paramount**: Do not implement logic without considering the `UX Requirements` section in every story.
2.  **Design Files**: 
    - You may find image files in `story-images` or `epic-images`. 
    - **If images are present**: Analyze them to match the implementation to the visual style.
    - **If images are missing**: This is expected. **You must ask the user** for their thoughts on the UI/UX or propose a standard implementation based on the `UX Requirements` text before generating code.
3.  **Source of Truth**: The individual `story-spec.md` files contain the specific acceptance criteria. If a detail is vague, cross-reference `pm-notes/PRD.md` or ask the user.
