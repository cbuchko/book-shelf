import { useEffect, useState } from "react"
import "./App.css"

function App() {
  const [books, setBooks] = useState([])
  const [bookInput, setBookInput] = useState("")

  useEffect(() => {
    fetch("http://localhost:5000/books")
      .then((res) => res.json())
      .then(setBooks)
  }, [])

  const addBook = () => {
    if (!bookInput) return
    fetch("http://localhost:5000/books", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: bookInput }),
    })
      .then((res) => res.json())
      .then((book) => setBooks([...books, book]))
    setBookInput("")
  }

  const clearBooks = () => {
    fetch(`http://localhost:5000/books`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    })
      .then((res) => res.json())
      .then(() => {
        setBooks([])
      })
  }

  return (
    <div className="container">
      <h1 className="text-3xl font-medium my-8">Book Shelf</h1>
      <form className="flex gap-3" onSubmit={addBook}>
        <input
          className="border border-black rounded-md px-2 py-1 w-full"
          placeholder="Enter a book..."
          value={bookInput}
          onChange={(e) => setBookInput(e.target.value)}
        />
        <button
          className="bg-purple-300 p-2 rounded-md cursor-pointer disabled:bg-purple-100 disabled:cursor-not-allowed"
          onClick={addBook}
          disabled={!bookInput}
        >
          Confirm
        </button>
      </form>
      {books.length > 0 && (
        <div className="flex justify-between items-center mt-8">
          <h4>Your Shelf:</h4>
          <h4 className="text-red-500 cursor-pointer" onClick={clearBooks}>
            Clear All
          </h4>
        </div>
      )}
      <ul className="mt-4">
        {books.map((book) => (
          <Book key={book.id} book={book} setBooks={setBooks} />
        ))}
      </ul>
    </div>
  )
}

const Book = ({ book, setBooks }) => {
  const [isEditing, setIsEditing] = useState(false)
  const [inputName, setInputName] = useState(book.name)

  const submitUpdate = () => {
    fetch(`http://localhost:5000/books/${book.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: inputName }),
    })
      .then((res) => res.json())
      .then(() =>
        setBooks((prevBooks) => {
          const prevIndex = prevBooks.findIndex((b) => b.id === book.id)
          const newBooks = [...prevBooks]
          newBooks[prevIndex] = { ...book, name: inputName }
          return newBooks
        })
      )
    setIsEditing(false)
  }

  const deleteBook = (id) => {
    fetch(`http://localhost:5000/books/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    })
      .then((res) => res.json())
      .then(() => {
        setBooks((prevBooks) => prevBooks.filter((book) => book.id !== id))
      })
  }

  return (
    <li className="flex justify-between items-center gap-4 py-4 border-b border-black">
      <div className="w-full">
        {!isEditing && (
          <h5 className="my-1 overflow-hidden text-ellipsis whitespace-nowrap">
            {inputName}
          </h5>
        )}
        {isEditing && (
          <input
            className="border border-black rounded-md px-2 py-1 w-full -ml-2"
            placeholder="Enter a book..."
            onChange={(e) => setInputName(e.target.value)}
            value={inputName}
          />
        )}
        <small>Read on: {book.createdAt}</small>
      </div>

      <div className="flex gap-3 items-center text-gray-700 w-max">
        {!isEditing && (
          <>
            <img
              src="/edit.svg"
              alt="edit"
              className="cursor-pointer h-5 w-5"
              onClick={() => setIsEditing(true)}
            />
            <img
              src="/trash.svg"
              alt="delete"
              className="cursor-pointer h-5 w-5"
              onClick={() => deleteBook(book.id)}
            />
          </>
        )}
        {isEditing && (
          <>
            <img
              src="/checkmark.svg"
              alt="update"
              className="h-5 w-5 cursor-pointer"
              onClick={submitUpdate}
            />
            <img
              src="/close.svg"
              alt="close"
              className="h-5 w-5 cursor-pointer"
              onClick={() => {
                setInputName(book.name)
                setIsEditing(false)
              }}
            />
          </>
        )}
      </div>
    </li>
  )
}

export default App
