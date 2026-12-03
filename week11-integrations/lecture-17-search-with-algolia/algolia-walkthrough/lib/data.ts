// OUR model of a book. In your shop, the books come from the database.
export type Book = {
  id: number;
  title: string;
  author: string;
  category: string;
  description: string;
  price: number; // whole kronor
  stock: number; // the truth is in the database, Algolia has a copy
};

export const books: Book[] = [
  { id: 1, title: "1984", author: "George Orwell", category: "Classics", description: "A state that watches everything.", price: 129, stock: 5 },
  { id: 2, title: "Dune", author: "Frank Herbert", category: "Science fiction", description: "A desert planet everyone wants to control.", price: 199, stock: 3 },
  { id: 3, title: "Gone Girl", author: "Gillian Flynn", category: "Thriller", description: "Amy disappears on her wedding anniversary.", price: 159, stock: 0 },
  { id: 4, title: "Pride and Prejudice", author: "Jane Austen", category: "Classics", description: "Elizabeth and Mr Darcy get each other wrong.", price: 129, stock: 8 },
  { id: 5, title: "Project Hail Mary", author: "Andy Weir", category: "Science fiction", description: "A teacher wakes up alone on a spaceship.", price: 229, stock: 4 },
  { id: 6, title: "The Hobbit", author: "J. R. R. Tolkien", category: "Fantasy", description: "Dwarves, a dragon and a stolen treasure.", price: 169, stock: 6 },
  { id: 7, title: "The Martian", author: "Andy Weir", category: "Science fiction", description: "An astronaut is left behind on Mars.", price: 179, stock: 2 },
  { id: 8, title: "The Name of the Wind", author: "Patrick Rothfuss", category: "Fantasy", description: "A famous wizard tells his own story.", price: 199, stock: 7 },
];
