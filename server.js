// Antigo
// const express = require("express")
// Novo
import express from "express";
import cors from "cors";

//import { PrismaClient } from '@prisma/client'
import "dotenv/config";
import { PrismaClient } from "./generated/prisma/client.ts";
const prisma = new PrismaClient();

const app = express();
app.use(express.json());
app.use(cors());

app.get("/usuarios", async (req, res) => {
  const allUsers = await prisma.user.findMany({
    include: {
      posts: true,
    },
  });
  //console.log("All users:", JSON.stringify(allUsers, null, 2));
  res.status(200).json(allUsers);
});
// req / request - Requisição
// res / - Reposta
app.post("/usuarios", async (req, res) => {
  const newUser = await prisma.user.create({
    data: {
      name: req.body.name,
      email: req.body.email,
      age: req.body.age,
      posts: {
        create: {
          title: "Hello World",
          content: "This is my first post!",
          published: true,
        },
      },
    },
    include: {
      posts: true,
    },
  });
  //console.log("Created user:", user);
  res.status(201).json(newUser);
  //res.status(201).json({ message: "Usuário criado com sucesso!"})
});

app.put("/usuarios/:id", async (req, res) => {
  const { id } = req.params;
  const { name, age, email } = req.body;

  try {
    const updatedPost = await prisma.user.update({
      where: { id: id }, // Onde (procura o post com este ID)
      data: { name, age, email }, // Os novos dados (o que atualizar)
    });
    res.json(updatedPost);
  } catch (error) {
    res.status(500).json({ error: "Erro ao Atualizar Usuário" });
  }
});

app.delete("/usuarios/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const deletePosts = prisma.post.deleteMany({
      where: {
        authorId: id,
      },
    });

    const deleteUser = prisma.user.delete({
      where: {
        id: id,
      },
    });

    const transaction = await prisma.$transaction([deletePosts, deleteUser]);
    res.status(204).json({ message: "Usuário deletado com sucesso!" });
  } catch (error) {
    res.status(500).json({ transaction });
  }
});

const server = app.listen(3000, () =>
  console.log(`
🚀 Server ready at: http://localhost:3000
⭐️ See sample requests: http://pris.ly/e/js/rest-express#3-using-the-rest-api`)
);
// http://localhost:3000
// npm init -y
