.PHONY: checks dev infra-up infra-down
checks:
	pnpm run lint:fix
	pnpm run build
	pnpm run test

dev:
	pnpm run dev

infra-up:
	docker compose up -d

infra-down:
	docker compose down

.PHONY: claude-symlinks cursor-symlinks
claude-symlinks:
	@bash etc/scripts/generate-claude-symlinks.sh

cursor-symlinks:
	@bash etc/scripts/generate-cursor-symlinks.sh
