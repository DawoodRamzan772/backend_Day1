const express = require("express");
const swaggerJsdoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");
const app = express();
const data = require("./data.json");
app.use(express.json());

const PORT = 3010;

// Swagger options
const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Tasks API",
      version: "1.0.0",
      description: "A simple Express Tasks API",
    },
    servers: [
      {
        url: `http://localhost:${PORT}`,
      },
    ],
    components: {
      schemas: {
        Task: {
          type: "object",
          required: ["title", "completed"],
          properties: {
            id: {
              type: "integer",
              description: "The auto-generated id of the task",
            },
            title: {
              type: "string",
              description: "The title of your task",
            },
            completed: {
              type: "boolean",
              description: "Whether the task is completed",
            },
          },
          example: {
            id: 1,
            title: "Learn Swagger",
            completed: false,
          },
        },
      },
    },
  },
  apis: ["./index.js"], // adjust path if file name is different
};

const specs = swaggerJsdoc(options);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(specs));

app.get("/", (req, res) => {
  res.send("Hello World!");
});

/**
 * @swagger
 * /api/tasks/{id}:
 *   get:
 *     summary: Get a task by ID
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Numeric ID of the task to get
 *     responses:
 *       200:
 *         description: Task found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Task'
 *       404:
 *         description: Task not found
 */
app.get("/api/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const task = data.find((task) => task.id === id);
  if (task) {
    res.status(200).json(task);
  } else {
    res.status(404).send("Task not found");
  }
});

/**
 * @swagger
 * /api/tasks:
 *   post:
 *     summary: Create a new task
 *     tags: [Tasks]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Task'
 *     responses:
 *       201:
 *         description: The created task
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Task'
 */
app.post("/api/tasks", (req, res) => {
  const { title, completed } = req.body;
  if (typeof title !== "string" || typeof completed !== "boolean") {
    return res.status(400).json({
      error: "Both 'title' (string) and 'completed' (boolean) are required.",
    });
  }
  const newTask = {
    id: data.length + 1,
    title,
    completed,
  };
  data.push(newTask);
  res.status(201).json(newTask);
});

/**
 * @swagger
 * /api/tasks/{id}:
 *   delete:
 *     summary: Delete a task by ID
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Numeric ID of the task to delete
 *     responses:
 *       204:
 *         description: Task deleted
 *       404:
 *         description: Task not found
 */
app.delete("/api/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = data.findIndex((task) => task.id === id);
  if (index !== -1) {
    data.splice(index, 1);
    res.status(204).send();
  } else {
    res.status(404).send("Task not found");
  }
});

/**
 * @swagger
 * /api/tasks/{id}:
 *   put:
 *     summary: Update a task by ID
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Numeric ID of the task to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Task'
 *     responses:
 *       200:
 *         description: Updated task
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Task'
 *       404:
 *         description: Task not found
 */
app.put("/api/tasks/:id", (req, res) => {
  const { title, completed } = req.body;
  const id = Number(req.params.id);
  const task = data.find((task) => task.id === id);

  if (typeof title !== "string" || typeof completed !== "boolean") {
    return res.status(400).json({
      error: "Both 'title' (string) and 'completed' (boolean) are required.",
    });
  }
  if (task) {
    task.title = title;
    task.completed = completed;
    res.status(200).json(task);
  } else {
    res.status(404).send("Task not found");
  }
});

/**
 * @swagger
 * /api/stats:
 *   get:
 *     summary: Get tasks statistics
 *     tags: [Stats]
 *     responses:
 *       200:
 *         description: Tasks statistics
 *         content:
 *           application/json:
 *             example:
 *               total: 10
 *               completed: 3
 *               pending: 7
 */
app.get("/api/stats", (req, res) => {
  const totalTasks = data.length;
  const completedTasks = data.filter((task) => task.completed).length;
  const pendingTasks = totalTasks - completedTasks;

  res.json({
    total: totalTasks,
    completed: completedTasks,
    pending: pendingTasks,
  });
});

/**
 * @swagger
 * /api/tasks:
 *   get:
 *     summary: Get all tasks or filter by title
 *     tags: [Tasks]
 *     parameters:
 *       - in: query
 *         name: title
 *         schema:
 *           type: string
 *         description: Title to filter tasks (case insensitive)
 *     responses:
 *       200:
 *         description: List of tasks
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Task'
 */
app.get("/api/tasks", (req, res) => {
  const { title } = req.query;
  if (title) {
    const filtered = data.filter((task) =>
      task.title.toLowerCase().includes(title.toLowerCase())
    );
    return res.status(200).json(filtered);
  }
  res.status(200).json(data);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Swagger docs at http://localhost:${PORT}/api-docs`);
});
