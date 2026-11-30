-- adds the Recipe and RecipeRating tables (KAN-31 recipe system + ratings).
-- written idempotent (IF NOT EXISTS): both are already on the shared live db
-- (added earlier via db execute), so this only creates them on fresh databases.
CREATE TABLE IF NOT EXISTS "Recipe" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "image" TEXT,
    "difficulty" TEXT NOT NULL DEFAULT 'Easy',
    "cookTime" TEXT NOT NULL DEFAULT '30 min',
    "servings" INTEGER NOT NULL DEFAULT 2,
    "spiceLevel" INTEGER NOT NULL DEFAULT 1,
    "tags" TEXT[],
    "requiredLevel" INTEGER NOT NULL DEFAULT 1,
    "xpReward" INTEGER NOT NULL DEFAULT 20,
    "ingredients" TEXT[],
    "steps" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Recipe_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "RecipeRating" (
    "id" TEXT NOT NULL,
    "recipeId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "taste" INTEGER NOT NULL,
    "difficulty" INTEGER NOT NULL,
    "makeAgain" INTEGER NOT NULL,
    "comment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RecipeRating_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "RecipeRating_recipeId_userId_key" ON "RecipeRating"("recipeId", "userId");
