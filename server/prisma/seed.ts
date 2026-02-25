import { PrismaClient } from "@prisma/client";
import { v4 as uuidv4 } from "uuid";
import { faker } from "@faker-js/faker";

const prisma = new PrismaClient();

async function main() {
  const userId = "YOUR_USER_UUID_HERE"; // Replace with your user's UUID from the database

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    console.error(`User with ID ${userId} does not exist.`);
    process.exit(1);
  }

  // ── Clean up existing data for this user ──
  console.log("Deleting existing data...");
  await prisma.budgetCategory.deleteMany({
    where: { budget: { userId } },
  });
  await prisma.budget.deleteMany({ where: { userId } });
  await prisma.transaction.deleteMany({ where: { userId } });
  await prisma.category.deleteMany({ where: { userId } });
  console.log("Old data cleared.");

  // ── Categories ──
  const categoryDefs = [
    { name: "Food & Groceries", description: "Meals, snacks, market runs" },
    { name: "Transport", description: "Boda boda, matatu, SafeBoda, fuel" },
    { name: "Utilities", description: "UMEME, NWSC water, internet" },
    { name: "Rent", description: "Monthly house rent" },
    { name: "Airtime & Data", description: "MTN/Airtel bundles and airtime" },
    { name: "Entertainment", description: "Going out, drinks, movies" },
    { name: "Health", description: "Pharmacy, clinic visits, gym" },
    { name: "Shopping", description: "Clothes, electronics, household items" },
    { name: "Personal Care", description: "Haircuts, toiletries, grooming" },
    { name: "Education", description: "Books, courses, subscriptions" },
    { name: "Savings & Investments", description: "SACCO, investment club, mobile money savings" },
    { name: "Gifts & Donations", description: "Church tithe, gifts, contributions" },
  ];

  const categories = await Promise.all(
    categoryDefs.map((c) =>
      prisma.category.create({
        data: { id: uuidv4(), name: c.name, description: c.description, userId },
      })
    )
  );

  const cat = Object.fromEntries(categories.map((c) => [c.name, c.id]));
  console.log(`Created ${categories.length} categories.`);

  // ── Budgets ──
  const today = new Date();
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

  const budgetDefs = [
    {
      name: "Monthly Food Budget",
      amount: 600000,
      period: "MONTHLY" as const,
      categories: ["Food & Groceries"],
    },
    {
      name: "Transport Budget",
      amount: 250000,
      period: "MONTHLY" as const,
      categories: ["Transport"],
    },
    {
      name: "Entertainment Budget",
      amount: 200000,
      period: "MONTHLY" as const,
      categories: ["Entertainment"],
    },
    {
      name: "Utilities & Bills",
      amount: 300000,
      period: "MONTHLY" as const,
      categories: ["Utilities", "Airtime & Data"],
    },
    {
      name: "Health & Wellness",
      amount: 150000,
      period: "MONTHLY" as const,
      categories: ["Health", "Personal Care"],
    },
  ];

  for (const b of budgetDefs) {
    const budget = await prisma.budget.create({
      data: {
        id: uuidv4(),
        userId,
        name: b.name,
        amount: b.amount,
        startDate: monthStart,
        period: b.period,
      },
    });

    for (const catName of b.categories) {
      await prisma.budgetCategory.create({
        data: {
          id: uuidv4(),
          budgetId: budget.id,
          categoryId: cat[catName],
        },
      });
    }
  }
  console.log(`Created ${budgetDefs.length} budgets.`);

  // ── Transactions ──
  const threeMonthsAgo = new Date();
  threeMonthsAgo.setMonth(today.getMonth() - 3);

  const transactions: any[] = [];
  const d = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

  // Walk each day
  const current = new Date(threeMonthsAgo);
  while (current <= today) {
    const date = d(current);
    const dow = date.getDay();
    const isWeekend = dow === 0 || dow === 6;
    const dayOfMonth = date.getDate();

    // ── Daily food (weekdays) ──
    if (!isWeekend) {
      // Morning: rolex or chapati + tea
      const morningOptions = [
        { desc: "Rolex for breakfast", min: 3000, max: 5000 },
        { desc: "Chapati & tea", min: 1500, max: 3000 },
        { desc: "Katogo from local joint", min: 4000, max: 7000 },
      ];
      const morning = faker.helpers.arrayElement(morningOptions);
      transactions.push({
        id: uuidv4(),
        categoryId: cat["Food & Groceries"],
        amount: faker.number.int({ min: morning.min, max: morning.max }),
        transactionDate: date,
        type: "Expense",
        userId,
        description: morning.desc,
      });

      // Lunch
      const lunchOptions = [
        { desc: "Lunch - posho & beans", min: 5000, max: 8000 },
        { desc: "Lunch - rice & meat stew", min: 7000, max: 12000 },
        { desc: "Lunch at cafeteria", min: 6000, max: 10000 },
        { desc: "Packed lunch ingredients", min: 3000, max: 6000 },
      ];
      const lunch = faker.helpers.arrayElement(lunchOptions);
      transactions.push({
        id: uuidv4(),
        categoryId: cat["Food & Groceries"],
        amount: faker.number.int({ min: lunch.min, max: lunch.max }),
        transactionDate: date,
        type: "Expense",
        userId,
        description: lunch.desc,
      });

      // Supper
      transactions.push({
        id: uuidv4(),
        categoryId: cat["Food & Groceries"],
        amount: faker.number.int({ min: 8000, max: 18000 }),
        transactionDate: date,
        type: "Expense",
        userId,
        description: faker.helpers.arrayElement([
          "Supper - matooke & groundnut sauce",
          "Supper - chips & chicken",
          "Supper - rice & beans",
          "Supper ingredients from market",
        ]),
      });

      // Transport to/from work
      transactions.push({
        id: uuidv4(),
        categoryId: cat["Transport"],
        amount: faker.number.int({ min: 2000, max: 5000 }),
        transactionDate: date,
        type: "Expense",
        userId,
        description: faker.helpers.arrayElement([
          "SafeBoda to work",
          "Boda boda to town",
          "Matatu to Kampala",
          "Boda to office",
        ]),
      });
      transactions.push({
        id: uuidv4(),
        categoryId: cat["Transport"],
        amount: faker.number.int({ min: 2000, max: 5000 }),
        transactionDate: date,
        type: "Expense",
        userId,
        description: faker.helpers.arrayElement([
          "Boda boda home",
          "SafeBoda back home",
          "Matatu home",
          "Taxi back from town",
        ]),
      });
    }

    // ── Weekend spending ──
    if (isWeekend) {
      // Brunch/eating out
      transactions.push({
        id: uuidv4(),
        categoryId: cat["Food & Groceries"],
        amount: faker.number.int({ min: 10000, max: 25000 }),
        transactionDate: date,
        type: "Expense",
        userId,
        description: faker.helpers.arrayElement([
          "Brunch at Cafe Javas",
          "Breakfast at Endiro Coffee",
          "Food from Chicken Tonight",
          "Groceries from Carrefour",
          "Weekend market shopping",
        ]),
      });

      // Entertainment (Saturdays mostly)
      if (dow === 6) {
        transactions.push({
          id: uuidv4(),
          categoryId: cat["Entertainment"],
          amount: faker.number.int({ min: 15000, max: 50000 }),
          transactionDate: date,
          type: "Expense",
          userId,
          description: faker.helpers.arrayElement([
            "Drinks with friends",
            "Night out in Kisementi",
            "Movie at Acacia Mall",
            "Drinks at Biryogo",
            "Hangout at The Square",
          ]),
        });
      }

      // Occasional transport
      if (faker.datatype.boolean()) {
        transactions.push({
          id: uuidv4(),
          categoryId: cat["Transport"],
          amount: faker.number.int({ min: 5000, max: 15000 }),
          transactionDate: date,
          type: "Expense",
          userId,
          description: faker.helpers.arrayElement([
            "Boda to mall",
            "SafeBoda to friend's place",
            "Uber to town",
          ]),
        });
      }
    }

    // ── Weekly groceries (Sundays) ──
    if (dow === 0) {
      transactions.push({
        id: uuidv4(),
        categoryId: cat["Food & Groceries"],
        amount: faker.number.int({ min: 30000, max: 80000 }),
        transactionDate: date,
        type: "Expense",
        userId,
        description: faker.helpers.arrayElement([
          "Weekly groceries from Nakasero Market",
          "Vegetables & fruits from market",
          "Weekly food shopping at Capital Shoppers",
          "Groceries from Quality Supermarket",
        ]),
      });
    }

    // ── Monthly fixed expenses (around 1st-5th) ──
    if (dayOfMonth === 1) {
      // Rent
      transactions.push({
        id: uuidv4(),
        categoryId: cat["Rent"],
        amount: 500000,
        transactionDate: date,
        type: "Expense",
        userId,
        description: "Monthly rent payment",
      });

      // Internet
      transactions.push({
        id: uuidv4(),
        categoryId: cat["Utilities"],
        amount: faker.number.int({ min: 60000, max: 100000 }),
        transactionDate: date,
        type: "Expense",
        userId,
        description: "Monthly WiFi/Internet subscription",
      });
    }

    if (dayOfMonth === 3) {
      // UMEME electricity
      transactions.push({
        id: uuidv4(),
        categoryId: cat["Utilities"],
        amount: faker.number.int({ min: 30000, max: 80000 }),
        transactionDate: date,
        type: "Expense",
        userId,
        description: "UMEME electricity token",
      });
    }

    if (dayOfMonth === 5) {
      // NWSC water
      transactions.push({
        id: uuidv4(),
        categoryId: cat["Utilities"],
        amount: faker.number.int({ min: 15000, max: 35000 }),
        transactionDate: date,
        type: "Expense",
        userId,
        description: "NWSC water bill",
      });
    }

    // ── Airtime & data (every ~5 days) ──
    if (dayOfMonth % 5 === 0) {
      transactions.push({
        id: uuidv4(),
        categoryId: cat["Airtime & Data"],
        amount: faker.helpers.arrayElement([5000, 10000, 20000, 25000]),
        transactionDate: date,
        type: "Expense",
        userId,
        description: faker.helpers.arrayElement([
          "MTN data bundle",
          "Airtel data bundle",
          "Airtime top-up",
          "MTN monthly bundle",
        ]),
      });
    }

    // ── Gym (Mon/Wed/Fri) ──
    if ([1, 3, 5].includes(dow) && faker.number.int({ min: 1, max: 10 }) > 3) {
      transactions.push({
        id: uuidv4(),
        categoryId: cat["Health"],
        amount: faker.helpers.arrayElement([5000, 7000, 10000]),
        transactionDate: date,
        type: "Expense",
        userId,
        description: "Gym session",
      });
    }

    // ── Haircut (twice a month) ──
    if (dayOfMonth === 10 || dayOfMonth === 25) {
      transactions.push({
        id: uuidv4(),
        categoryId: cat["Personal Care"],
        amount: faker.number.int({ min: 5000, max: 15000 }),
        transactionDate: date,
        type: "Expense",
        userId,
        description: faker.helpers.arrayElement([
          "Haircut at barber",
          "Barber visit",
        ]),
      });
    }

    // ── Pharmacy / clinic (~8% chance) ──
    if (faker.number.int({ min: 1, max: 100 }) <= 8) {
      transactions.push({
        id: uuidv4(),
        categoryId: cat["Health"],
        amount: faker.number.int({ min: 5000, max: 50000 }),
        transactionDate: date,
        type: "Expense",
        userId,
        description: faker.helpers.arrayElement([
          "Panadol & cold medicine",
          "Pharmacy visit",
          "Clinic consultation",
          "Medication refill",
        ]),
      });
    }

    // ── Shopping (~10% chance) ──
    if (faker.number.int({ min: 1, max: 100 }) <= 10) {
      transactions.push({
        id: uuidv4(),
        categoryId: cat["Shopping"],
        amount: faker.number.int({ min: 15000, max: 150000 }),
        transactionDate: date,
        type: "Expense",
        userId,
        description: faker.helpers.arrayElement([
          "New t-shirt from Owino Market",
          "Phone charger",
          "Household supplies",
          "New shoes",
          "Kitchen utensils",
          "Bedsheets from Game",
        ]),
      });
    }

    // ── Church tithe / gifts (Sundays, ~60% chance) ──
    if (dow === 0 && faker.number.int({ min: 1, max: 10 }) <= 6) {
      transactions.push({
        id: uuidv4(),
        categoryId: cat["Gifts & Donations"],
        amount: faker.helpers.arrayElement([5000, 10000, 20000, 50000]),
        transactionDate: date,
        type: "Expense",
        userId,
        description: faker.helpers.arrayElement([
          "Church tithe",
          "Church offering",
          "Contribution for friend's function",
        ]),
      });
    }

    // ── Savings / investment club (15th of each month) ──
    if (dayOfMonth === 15) {
      transactions.push({
        id: uuidv4(),
        categoryId: cat["Savings & Investments"],
        amount: 200000,
        transactionDate: date,
        type: "Expense",
        userId,
        description: "Monthly investment club contribution",
      });
      transactions.push({
        id: uuidv4(),
        categoryId: cat["Savings & Investments"],
        amount: 100000,
        transactionDate: date,
        type: "Expense",
        userId,
        description: "SACCO savings deposit",
      });
    }

    current.setDate(current.getDate() + 1);
  }

  // ── Income ──
  for (let m = 0; m < 3; m++) {
    const salaryDate = new Date(today.getFullYear(), today.getMonth() - m, 28);
    if (salaryDate <= today) {
      transactions.push({
        id: uuidv4(),
        categoryId: null,
        amount: 2500000,
        transactionDate: d(salaryDate),
        type: "Income",
        userId,
        description: "Monthly salary",
      });
    }
  }

  // Freelance income (2-3 times over 3 months)
  const freelanceCount = faker.number.int({ min: 2, max: 3 });
  for (let i = 0; i < freelanceCount; i++) {
    const randomDate = faker.date.between({ from: threeMonthsAgo, to: today });
    transactions.push({
      id: uuidv4(),
      categoryId: null,
      amount: faker.number.int({ min: 300000, max: 1200000 }),
      transactionDate: d(randomDate),
      type: "Income",
      userId,
      description: faker.helpers.arrayElement([
        "Freelance web project payment",
        "Side gig payment",
        "Freelance design work",
      ]),
    });
  }

  // Mobile money received (random gifts/repayments)
  const momoCount = faker.number.int({ min: 3, max: 5 });
  for (let i = 0; i < momoCount; i++) {
    const randomDate = faker.date.between({ from: threeMonthsAgo, to: today });
    transactions.push({
      id: uuidv4(),
      categoryId: null,
      amount: faker.number.int({ min: 10000, max: 100000 }),
      transactionDate: d(randomDate),
      type: "Income",
      userId,
      description: faker.helpers.arrayElement([
        "MoMo received - debt repayment",
        "Money from mum",
        "Gift received via mobile money",
        "Refund from friend",
      ]),
    });
  }

  // ── Insert all transactions in batches ──
  const BATCH_SIZE = 500;
  for (let i = 0; i < transactions.length; i += BATCH_SIZE) {
    const batch = transactions.slice(i, i + BATCH_SIZE);
    await prisma.transaction.createMany({ data: batch, skipDuplicates: true });
    console.log(`Inserted transactions ${i + 1} to ${i + batch.length}`);
  }

  console.log(
    `\nSeeding complete: ${categories.length} categories, ${budgetDefs.length} budgets, ${transactions.length} transactions.`
  );
}

main()
  .catch((e) => {
    console.error("Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
