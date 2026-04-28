@AGENTS.md

## Auto GitHub Push

코드 파일이 수정(Write/Edit)될 때마다 자동으로 해당 파일을 스테이징하고 커밋 후 `origin claude/vigorous-johnson-180b71` 브랜치에 푸시합니다.

설정 위치: `.claude/settings.json` → `hooks.PostToolUse` (matcher: `Write|Edit`)
