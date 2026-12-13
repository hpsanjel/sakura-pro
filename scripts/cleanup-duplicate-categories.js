const { PrismaClient } = require('../src/generated/prisma/client');

const prisma = new PrismaClient();

// Standard category names that should exist
const STANDARD_CATEGORIES = [
  "Documentation",
  "Application Process", 
  "Financial",
  "Visa & Immigration",
  "Travel & Accommodation",
  "Pre-Departure",
  "Post-Arrival"
];

async function cleanupDuplicateCategories() {

  try {
    // Get the first consultancy
    let consultancy = await prisma.consultancy.findFirst();
    
    if (!consultancy) {
      return;
    }


    // Get all categories for this consultancy
    const allCategories = await prisma.todoCategory.findMany({
      where: {
        consultancyId: consultancy.id
      },
      include: {
        _count: {
          select: {
            todos: true,
            templates: true
          }
        }
      }
    });


    // Group categories by name
    const categoriesByName = allCategories.reduce((groups, category) => {
      if (!groups[category.name]) {
        groups[category.name] = [];
      }
      groups[category.name].push(category);
      return groups;
    }, {});

    // Process each category name group
    for (const [categoryName, categories] of Object.entries(categoriesByName)) {
      
      if (categories.length === 1) {
        continue;
      }

      // Sort by creation date to keep the oldest one
      categories.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      
      // Keep the first (oldest) category, delete the rest
      const [keepCategory, ...deleteCategories] = categories;
      

      // Update todos and templates to point to the kept category before deleting duplicates
      for (const deleteCategory of deleteCategories) {
        // Update todos
        if (deleteCategory._count.todos > 0) {
          await prisma.studentTodo.updateMany({
            where: {
              categoryId: deleteCategory.id
            },
            data: {
              categoryId: keepCategory.id
            }
          });
        }

        // Update templates
        if (deleteCategory._count.templates > 0) {
          await prisma.todoTemplate.updateMany({
            where: {
              categoryId: deleteCategory.id
            },
            data: {
              categoryId: keepCategory.id
            }
          });
        }

        // Delete the duplicate category
        await prisma.todoCategory.delete({
          where: {
            id: deleteCategory.id
          }
        });
      }
    }

    // Now handle non-standard category names
    
    const nonStandardCategories = allCategories.filter(
      category => !STANDARD_CATEGORIES.includes(category.name)
    );

    if (nonStandardCategories.length > 0) {
      nonStandardCategories.forEach(category => {
      });

      // For now, let's just report them. In a real cleanup, you might want to:
      // 1. Map them to standard categories
      // 2. Or ask the user what to do with them
    }

    // Final count
    const finalCategories = await prisma.todoCategory.count({
      where: {
        consultancyId: consultancy.id
      }
    });


    // Show final categories
    const finalCategoryList = await prisma.todoCategory.findMany({
      where: {
        consultancyId: consultancy.id
      },
      orderBy: {
        name: 'asc'
      },
      select: {
        name: true,
        _count: {
          select: {
            todos: true,
            templates: true
          }
        }
      }
    });

    finalCategoryList.forEach(category => {
    });

  } catch (error) {
    console.error("❌ Error cleaning up categories:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the cleanup function
cleanupDuplicateCategories()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Cleanup failed:", error);
    process.exit(1);
  });
