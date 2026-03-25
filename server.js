const express = require("express");
const fs = require("fs");

const app = express();
const PORT = 3000;

app.use(express.json());

const DATA_FILE = "./users.json";

// Read users
const getUsers = () => {
  const data = fs.readFileSync(DATA_FILE);
  return JSON.parse(data);
};

// Save users
const saveUsers = (users) => {
  fs.writeFileSync(DATA_FILE, JSON.stringify(users, null, 2));
};



// GET /users
app.get("/users", (req, res) => {
  let users = getUsers();

  const { search, sort, order } = req.query;

  if (search) {
    users = users.filter((u) =>
      u.name.toLowerCase().includes(search.toLowerCase())
    );
  }

  if (sort) {
    users.sort((a, b) => {
      if (order === "desc") {
        return b[sort].localeCompare(a[sort]);
      }
      return a[sort].localeCompare(b[sort]);
    });
  }

  res.json(users);
});



// GET /users/:id
app.get("/users/:id", (req, res) => {
  const users = getUsers();
  const user = users.find((u) => u.id == req.params.id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.json(user);
});



// POST /users
app.post("/users", (req, res) => {
  const users = getUsers();

  const newUser = {
    id: Date.now(),
    name: req.body.name,
    email: req.body.email,
  };

  users.push(newUser);
  saveUsers(users);

  res.status(201).json(newUser);
});



// PUT /users/:id
app.put("/users/:id", (req, res) => {
  const users = getUsers();

  const index = users.findIndex((u) => u.id == req.params.id);

  if (index === -1) {
    return res.status(404).json({ message: "User not found" });
  }

  users[index].name = req.body.name || users[index].name;
  users[index].email = req.body.email || users[index].email;

  saveUsers(users);

  res.json(users[index]);
});



// DELETE /users/:id
app.delete("/users/:id", (req, res) => {
  let users = getUsers();

  const newUsers = users.filter((u) => u.id != req.params.id);

  if (users.length === newUsers.length) {
    return res.status(404).json({ message: "User not found" });
  }

  saveUsers(newUsers);

  res.json({ message: "User deleted successfully" });
});



app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});