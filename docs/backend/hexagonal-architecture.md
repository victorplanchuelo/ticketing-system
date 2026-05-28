# 🎯 Hexagonal Architecture / DDD
## 💡 Convention
The backend follows Hexagonal Architecture with DDD tactical patterns on top of Next.js 16. Code is organized in three layers:
- **Domain** — Aggregates, Value Objects, Repository interfaces, Domain Events. No framework dependencies.
- **Application** — One use case per class. Orchestrates domain objects. Decorated with `@Service()` for DI.
- **Infrastructure** — Implementations of domain interfaces (repositories, gateways). Framework and library aware.
Directory structure:
```
src/contexts/
  {bounded-context}/
    {aggregate}/
      domain/          # Aggregates, VOs, interfaces
      application/     # Use cases (one per folder)
        {use-case}/
      infrastructure/  # Repository impls, gateways
```
Frontend lives in `src/app/`, API routes in `src/app/api/`.
## 🏆 Benefits
- Domain logic stays framework-agnostic and independently testable.
- Swapping infrastructure (e.g. database, external API) requires no domain or application changes.
- One use case per class keeps application services small, focused, and easy to name.
- Folder structure mirrors the architecture, making navigation predictable.
## 👀 Examples
### ✅ Good: Use case with single responsibility
```typescript
import { Service } from "diod";
import { CookedDishPrimitives } from "../../domain/CookedDish";
import { CookedDishRepository } from "../../domain/CookedDishRepository";
@Service()
export class AllCookedDishesSearcher {
	constructor(private readonly repository: CookedDishRepository) {}
	async searchAll(): Promise<CookedDishPrimitives[]> {
		const dishes = await this.repository.searchAll();
		return dishes.map((dish) => dish.toPrimitives());
	}
}
```
### ❌ Bad: Use case that depends on infrastructure directly
```typescript
import { Service } from "diod";
import { PostgresConnection } from "../../../shared/infrastructure/postgres/PostgresConnection";
@Service()
export class AllCookedDishesSearcher {
	constructor(private readonly connection: PostgresConnection) {}
	async searchAll(): Promise<CookedDishPrimitives[]> {
		const rows = await this.connection.query("SELECT * FROM cooked_dishes");
		return rows;
	}
}
```
## 🧐 Real world examples
- Domain aggregate: 
```typescript
import { AggregateRoot } from "../../../shared/domain/AggregateRoot";
import { Ingredient } from "../../../shared/domain/Ingredient";
import { IngredientType } from "../../../shared/domain/IngredientType";

import { CookedDishId } from "./CookedDishId";

export interface CookedDishPrimitives {
	id: string;
	name: string;
	description: string;
	ingredients: { name: string; type: string }[];
}

export class CookedDish extends AggregateRoot {
	constructor(
		readonly id: CookedDishId,
		readonly name: string,
		readonly description: string,
		readonly ingredients: Ingredient[],
	) {
		super();
	}

	static create(
		id: string,
		name: string,
		description: string,
		ingredients: { name: string; type: string }[],
	): CookedDish {
		return new CookedDish(
			new CookedDishId(id),
			name,
			description,
			ingredients.map(
				(ingredient) =>
					new Ingredient(
						ingredient.name,
						ingredient.type as IngredientType,
					),
			),
		);
	}

	static fromPrimitives(primitives: CookedDishPrimitives): CookedDish {
		return new CookedDish(
			new CookedDishId(primitives.id),
			primitives.name,
			primitives.description,
			primitives.ingredients.map(
				(ingredient) =>
					new Ingredient(
						ingredient.name,
						ingredient.type as IngredientType,
					),
			),
		);
	}

	toPrimitives(): CookedDishPrimitives {
		return {
			id: this.id.value,
			name: this.name,
			description: this.description,
			ingredients: this.ingredients.map((ingredient) =>
				ingredient.toPrimitives(),
			),
		};
	}
}
```
- Domain repository interface: 
```typescript
import { CookedDish } from "./CookedDish";
import { CookedDishId } from "./CookedDishId";

export abstract class CookedDishRepository {
	abstract save(dish: CookedDish): Promise<void>;

	abstract searchById(id: CookedDishId): Promise<CookedDish | null>;

	abstract searchAll(): Promise<CookedDish[]>;

	abstract searchByRecentSimilarIngredients(
		ingredientNames: string[],
	): Promise<CookedDish[]>;
}
```
- Application use case: 
```typescript
import { Service } from "diod";

import { CookedDish } from "../../domain/CookedDish";
import { CookedDishRepository } from "../../domain/CookedDishRepository";

@Service()
export class CookedDishCreator {
	constructor(private readonly repository: CookedDishRepository) {}

	async create(
		id: string,
		name: string,
		description: string,
		ingredients: { name: string; type: string }[],
	): Promise<void> {
		const dish = CookedDish.create(id, name, description, ingredients);

		await this.repository.save(dish);
	}
}
```
- Application use case: 
```typescript
import { Service } from "diod";

import { CookedDishPrimitives } from "../../domain/CookedDish";
import { CookedDishRepository } from "../../domain/CookedDishRepository";

@Service()
export class AllCookedDishesSearcher {
	constructor(private readonly repository: CookedDishRepository) {}

	async searchAll(): Promise<CookedDishPrimitives[]> {
		const dishes = await this.repository.searchAll();

		return dishes.map((dish) => dish.toPrimitives());
	}
}
```
- Infrastructure repository: 
```typescript
import { Service } from "diod";
import { Row } from "postgres";

import { EmbeddingsGenerator } from "../../../shared/domain/EmbeddingsGenerator";
import { PostgresConnection } from "../../../shared/infrastructure/postgres/PostgresConnection";
import { PostgresRepository } from "../../../shared/infrastructure/postgres/PostgresRepository";
import { CookedDish } from "../domain/CookedDish";
import { CookedDishId } from "../domain/CookedDishId";
import { CookedDishRepository } from "../domain/CookedDishRepository";

@Service()
export class PostgresCookedDishRepository
	extends PostgresRepository<CookedDish>
	implements CookedDishRepository
{
	constructor(
		connection: PostgresConnection,
		private readonly embeddingsGenerator: EmbeddingsGenerator,
	) {
		super(connection);
	}

	async save(dish: CookedDish): Promise<void> {
		const primitives = dish.toPrimitives();
		const embedding = await this.generateEmbedding(dish);

		await this.execute`
			INSERT INTO dishes.cooked_dishes (id, name, description, ingredients, embedding)
			VALUES (
				${primitives.id},
				${primitives.name},
				${primitives.description},
				${this.sql.json(primitives.ingredients)},
				${embedding}
			);
		`;
	}

	async searchById(id: CookedDishId): Promise<CookedDish | null> {
		return this.searchOne`
			SELECT id, name, description, ingredients
			FROM dishes.cooked_dishes
			WHERE id = ${id.value};
		`;
	}

	async searchAll(): Promise<CookedDish[]> {
		return this.searchMany`
			SELECT id, name, description, ingredients
			FROM dishes.cooked_dishes
			ORDER BY cooked_at DESC;
		`;
	}

	async searchByRecentSimilarIngredients(
		ingredientNames: string[],
	): Promise<CookedDish[]> {
		const queryText = `Ingredients: ${ingredientNames.join(", ")}`;
		const embedding = await this.embeddingsGenerator.embed(queryText);
		const embeddingJson = JSON.stringify(embedding);

		return this.searchMany`
			SELECT id, name, description, ingredients
			FROM dishes.cooked_dishes
			WHERE cooked_at >= NOW() - INTERVAL '1 month'
			ORDER BY embedding <=> ${embeddingJson}::vector
			LIMIT 5;
		`;
	}

	protected toAggregate(row: Row): CookedDish {
		return CookedDish.fromPrimitives({
			id: row.id as string,
			name: row.name as string,
			description: row.description as string,
			ingredients: row.ingredients as { name: string; type: string }[],
		});
	}

	private async generateEmbedding(dish: CookedDish): Promise<string> {
		const text = this.formatDishForEmbedding(dish);
		const vector = await this.embeddingsGenerator.embed(text);

		return JSON.stringify(vector);
	}

	private formatDishForEmbedding(dish: CookedDish): string {
		const ingredients = dish.ingredients.map((i) => i.name).join(", ");

		return `Name: ${dish.name}|Description: ${dish.description}|Ingredients: ${ingredients}`;
	}
}
```
- Shared domain base class: 
```typescript
import { DomainEvent } from "./event/DomainEvent";

export abstract class AggregateRoot {
	private domainEvents: DomainEvent[] = [];

	pullDomainEvents(): DomainEvent[] {
		const domainEvents = this.domainEvents;
		this.domainEvents = [];

		return domainEvents;
	}

	record(event: DomainEvent): void {
		this.domainEvents.push(event);
	}
}
```
## 🔗 Related agreements
- [Dependency Injection with DIOD](dependency-injection-diod.md)
- [Object Mothers for Testing](../testing/object-mothers.md)
- [Mock Objects for Testing](../testing/mock-objects.md)