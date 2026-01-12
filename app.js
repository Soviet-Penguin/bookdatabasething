const SUPABASE_URL = "https://hqlsaunxphpocnepbkmo.supabase.co"
const SUPABASE_ANON_KEY = "sb_publishable_daQoBpG0s2av0G7f0niR0w_0Im9SRlL"

const client = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// Utilities
function showElement(el) { el.classList.remove("hidden"); el.classList.add("visible") }
function hideElement(el) { el.classList.remove("visible"); el.classList.add("hidden") }

// DOM Elements
const loginBtn = document.getElementById("login-btn")
const signupBtn = document.getElementById("signup-btn")
const loginSubmit = document.getElementById("login-submit")
const signupSubmit = document.getElementById("signup-submit")
const searchBtn = document.getElementById("search-btn")
const addBtn = document.getElementById("add-btn")

const authButtons = document.getElementById("auth-buttons")
const loginForm = document.getElementById("login-form")
const signupForm = document.getElementById("signup-form")
const booksSection = document.getElementById("books-section")

const emailInput = document.getElementById("email")
const passwordInput = document.getElementById("password")
const emailSignupInput = document.getElementById("email-signup")
const passwordSignupInput = document.getElementById("password-signup")
const searchInput = document.getElementById("search")
const titleInput = document.getElementById("title")
const authorInput = document.getElementById("author")
const booksEl = document.getElementById("books")

// Event listeners
loginBtn.addEventListener("click", () => { hideElement(authButtons); hideElement(signupForm); showElement(loginForm) })
signupBtn.addEventListener("click", () => { hideElement(authButtons); hideElement(loginForm); showElement(signupForm) })

signupSubmit.addEventListener("click", async () => {
  const { error } = await client.auth.signUp({ email: emailSignupInput.value, password: passwordSignupInput.value })
  if (error) return alert(error.message)
  alert("Registered! You can now login.")
  hideElement(signupForm)
  showElement(loginForm)
})

loginSubmit.addEventListener("click", async () => {
  const { data, error } = await client.auth.signInWithPassword({ email: emailInput.value, password: passwordInput.value })
  if (error) return alert(error.message)
  hideElement(loginForm); hideElement(signupForm); hideElement(authButtons)
  showElement(booksSection)
  loadBooks()
})

searchBtn.addEventListener("click", async () => {
  const q = searchInput.value
  const { data } = await client.from("books").select("*").ilike("title", `%${q}%`)
  render(data)
})

addBtn.addEventListener("click", async () => {
  const user = (await client.auth.getUser()).data.user
  if (!user) return alert("Login first")

  // Replace any dash-type with " by "
  const title = titleInput.value.replace(/[\u2013\u2014\-]/g, " by ").trim()
  const author = authorInput.value.replace(/[\u2013\u2014\-]/g, " by ").trim()

  await client.from("books").insert({ title, author, user_id: user.id })
  loadBooks()

  titleInput.value = ""
  authorInput.value = ""
})

// Functions
async function loadBooks() {
  const { data } = await client.from("books").select("*").order("created_at", { ascending:false })
  render(data)
}

function render(books) {
  booksEl.innerHTML = ""
  books.forEach(b => {
    const li = document.createElement("li")
    li.textContent = `${b.title} — ${b.author}`

    // Create delete button
    const delBtn = document.createElement("button")
    delBtn.textContent = "Delete"

    // <-- ADD STYLING HERE -->
    delBtn.style.background = "#ff4d4f"
    delBtn.style.color = "#fff"
    delBtn.style.border = "none"
    delBtn.style.borderRadius = "6px"
    delBtn.style.cursor = "pointer"
    delBtn.style.marginLeft = "10px"
    delBtn.style.padding = "2px 6px"
    delBtn.style.fontSize = "12px"

    // Delete action
    delBtn.addEventListener("click", async () => {
      if (!confirm(`Delete "${b.title}"?`)) return
      await client.from("books").delete().eq("id", b.id)
      loadBooks()
    })

    li.appendChild(delBtn)
    booksEl.appendChild(li)
  })
}

