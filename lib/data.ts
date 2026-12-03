const usersData = [
    { email: "alice@mail.com", username: "razeen", firstName: "Razeen", lastName: "Shaikh" },
    { email: "bob@mail.com", username: "bob", firstName: "Bob", lastName: "Smith" },
    { email: "charlie@mail.com", username: "charlie", firstName: "Charlie", lastName: "Brown" },
    { email: "kali@mail.com", username: "kali", firstName: "Kali", lastName: "Smith" },
    { email: "jane@mail.com", username: "jane", firstName: "Jane", lastName: "Doe" },
    { email: "john@mail.com", username: "john", firstName: "John", lastName: "Doe" },
    { email: "mark@mail.com", username: "mark", firstName: "Mark", lastName: "Smith" },
    { email: "jim@mail.com", username: "jim", firstName: "Jim", lastName: "Smith" },
    { email: "joe@mail.com", username: "joe", firstName: "Joe", lastName: "Smith" },
    { email: "mike@mail.com", username: "mike", firstName: "Mike", lastName: "Smith" },
    { email: "sally@mail.com", username: "sally", firstName: "Sally", lastName: "Smith" },
    { email: "sue@mail.com", username: "sue", firstName: "Sue", lastName: "Smith" },
    { email: "tom@mail.com", username: "tom", firstName: "Tom", lastName: "Smith" },
    { email: "tim@mail.com", username: "tim", firstName: "Tim", lastName: "Smith" },
];


const tutorialsData = [
    { title: "Basics of HTML", description: "Learn the fundamental structure of an HTML document.", content: '# Basics of HTML\n## Introduction\nHTML (HyperText Markup Language) is the standard language for creating web pages. It structures content using elements enclosed in tags.\n## Setting Up an HTML Document\nEvery HTML document follows a basic structure:\n```html\n<!DOCTYPE html>\n<html>\n  <head>\n    <title>My First Webpage</title>\n  </head>\n  <body>\n    <h1>Welcome to HTML</h1>\n    <p>This is a simple webpage.</p>\n  </body>\n</html>\n```\n### Explanation:\n* `<!DOCTYPE html>` declares the document type.\n* `<html>` is the root element.\n* `<head>` contains meta-information and the title.\n* `<body>` contains the visible page content.\n## Common HTML Elements\n### Headings\nHeadings range from `<h1>` (largest) to `<h6>` (smallest):\n```html\n<h1>Main Heading</h1>\n<h2>Subheading</h2>\n<h3>Smaller Heading</h3>\n```\n### Paragraphs\nText is wrapped in `<p>` tags:\n```html\n<p>This is a paragraph.</p>\n```\n### Links\nCreate hyperlinks using `<a>`:\n```html\n<a href="https://www.example.com">Visit Example</a>\n```\n### Images\nDisplay images with `<img>`:\n```html\n<img src="image.jpg" alt="Description of image">\n```\n### Lists\n#### Ordered List:\n```html\n<ol>\n  <li>First item</li>\n  <li>Second item</li>\n</ol>\n```\n#### Unordered List:\n```html\n<ul>\n  <li>Item one</li>\n  <li>Item two</li>\n</ul>\n```\n## Forms\nForms collect user input:\n```html\n<form>\n  <label for="name">Name:</label>\n  <input type="text" id="name" name="name">\n  <input type="submit" value="Submit">\n</form>\n```\n## Tables\nTables organize data:\n```html\n<table>\n  <tr>\n    <th>Name</th>\n    <th>Age</th>\n  </tr>\n  <tr>\n    <td>Alice</td>\n    <td>25</td>\n  </tr>\n</table>\n```\n## Conclusion\nThis guide covers the fundamentals of HTML. Practice by creating your own webpages and experimenting with different elements.', cost: 0, isLocked: false, category: "HTML" },
    {
        title: "HTML Document Structure", description: "Understand the elements that make up an HTML document.", content: `# **HTML Document Structure**  

## **Introduction**  
HTML (HyperText Markup Language) forms the backbone of every web page. It provides the structure and meaning to content by using elements like headings, paragraphs, links, images, and more. Understanding the **HTML document structure** is crucial for building well-structured, accessible, and SEO-friendly websites.  

---

## **Basic Structure of an HTML Document**  

An HTML document consists of several key elements, each serving a specific purpose. Below is a basic HTML template:  

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>My First Web Page</title>
</head>
<body>
<h1>Welcome to My Web Page</h1>
<p>This is a simple HTML document.</p>
</body>
</html>
\`\`\`
---

## **Breakdown of the Structure**  

### **1. \`<!DOCTYPE html>\` â€“ Document Type Declaration**  
- Declares the document as an HTML5 document.  
- Ensures that the browser correctly interprets the HTML.  

### **2. \`<html>\` â€“ The Root Element**  
- The entire HTML document is wrapped inside this tag.  
- The \`lang="en"\` attribute specifies that the language of the document is English.  

### **3. \`<head>\` â€“ Metadata Section**  
- Contains information about the document, such as:  
- \`<meta charset="UTF-8">\` â€“ Specifies character encoding (UTF-8 supports all characters).  
- \`<meta name="viewport" content="width=device-width, initial-scale=1.0">\` â€“ Ensures responsiveness.  
- \`<title>\` â€“ Sets the title displayed on the browser tab.  

### **4. \`<body>\` â€“ Content Section**  
- Holds the visible content of the webpage, including:  
- \`<h1>\` â€“ A heading tag (largest level).  
- \`<p>\` â€“ A paragraph tag for text.  

---

## **Visual Representation of HTML Structure**  

\`\`\`
HTML Document
â”œâ”€â”€ <!DOCTYPE html>
â”œâ”€â”€ <html>
â”‚   â”œâ”€â”€ <head>
â”‚   â”‚   â”œâ”€â”€ <meta charset="UTF-8">
â”‚   â”‚   â”œâ”€â”€ <meta name="viewport">
â”‚   â”‚   â”œâ”€â”€ <title>
â”‚   â”œâ”€â”€ <body>
â”‚   â”‚   â”œâ”€â”€ <h1>
â”‚   â”‚   â”œâ”€â”€ <p>
\`\`\`

---

## **Additional HTML Elements**  

| Element | Description |
|---------|------------|
| \`<h1> to <h6>\` | Headings for structuring content. \`<h1>\` is the most important. |
| \`<p>\` | Defines a paragraph. |
| \`<a>\` | Creates hyperlinks. |
| \`<img>\` | Displays images. |
| \`<ul>\` & \`<ol>\` | Unordered and ordered lists, respectively. |
| \`<table>\` | Defines tables in HTML. |

---

## **Example: A Simple Web Page with Multiple Elements**  

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>HTML Structure Example</title>
</head>
<body>
<h1>Welcome to My Website</h1>
<p>This is an example of an HTML document structure.</p>

<h2>Navigation</h2>
<ul>
    <li><a href="#about">About</a></li>
    <li><a href="#contact">Contact</a></li>
</ul>

<h2 id="about">About Me</h2>
<p>I am learning HTML and building web pages!</p>

<h2 id="contact">Contact</h2>
<p>Email me at: <a href="mailto:example@example.com">example@example.com</a></p>
</body>
</html>
\`\`\`

---

## **Conclusion**  
Understanding the HTML document structure is the first step to becoming a web developer. A well-structured HTML page ensures better readability, maintainability, and SEO performance.  

Next, you can explore **HTML Attributes and Elements** to enhance your knowledge! ðŸš€
`, unlockxp: 10, isLocked: true
    },
    {
        title: "Text Formatting", description: "Learn how to style text using HTML elements.", content: `
# **Text Formatting in HTML**  

## **Introduction**  
Text formatting in HTML allows you to style and enhance textual content to improve readability and presentation. HTML provides a variety of elements to apply styles such as bold, italic, underlining, highlighting, and more. Understanding these elements helps in structuring content effectively on web pages.  

---

## **Basic Text Formatting Elements**  

HTML offers several text formatting tags, each serving a different purpose. Below is a table summarizing the most commonly used elements:  

| **Tag** | **Description** | **Example** |
|---------|---------------|-------------|
| \`<b>\` | Bold text (without importance) | \`<b>Bold Text</b>\` â†’ **Bold Text** |
| \`<strong>\` | Important bold text | \`<strong>Important</strong>\` â†’ **Important** |
| \`<i>\` | Italic text (without emphasis) | \`<i>Italic Text</i>\` â†’ *Italic Text* |
| \`<em>\` | Emphasized text | \`<em>Emphasis</em>\` â†’ *Emphasis* |
| \`<u>\` | Underlined text | \`<u>Underlined</u>\` â†’ _Underlined_ |
| \`<mark>\` | Highlighted text | \`<mark>Highlighted</mark>\` â†’ <mark>Highlighted</mark> |
| \`<small>\` | Smaller text | \`<small>Smaller</small>\` â†’ <small>Smaller</small> |
| \`<del>\` | Strikethrough (deleted) text | \`<del>Deleted</del>\` â†’ ~~Deleted~~ |
| \`<ins>\` | Inserted (underlined) text | \`<ins>Inserted</ins>\` â†’ <ins>Inserted</ins> |
| \`<sub>\` | Subscript text | \`H<sub>2</sub>O\` â†’ Hâ‚‚O |
| \`<sup>\` | Superscript text | \`E = mc<sup>2</sup>\` â†’ E = mcÂ² |

---

## **Example: Using Text Formatting in HTML**  

Hereâ€™s a simple example demonstrating different text formatting elements in action:  

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Text Formatting in HTML</title>
</head>
<body>
<h1>Text Formatting Example</h1>
<p>This is a <b>bold</b> text.</p>
<p>This is an <i>italic</i> text.</p>
<p>This is an <strong>important</strong> statement.</p>
<p>This is an <em>emphasized</em> text.</p>
<p>This text is <u>underlined</u>.</p>
<p>This text is <mark>highlighted</mark>.</p>
<p>This is <small>smaller</small> text.</p>
<p>This text has a <del>strikethrough</del>.</p>
<p>This text is <ins>inserted</ins>.</p>
<p>Chemical formula for water: H<sub>2</sub>O</p>
<p>Einsteinâ€™s equation: E = mc<sup>2</sup></p>
</body>
</html>
\`\`\`

---

## **Best Practices for Text Formatting**  

1. **Use \`<strong>\` instead of \`<b>\` when the text is important.**  
2. **Use \`<em>\` instead of \`<i>\` for emphasis.**  
3. **Avoid excessive use of \`<u>\`, \`<b>\`, or \`<i>\` as it can make the content difficult to read.**  
4. **Use \`<mark>\` sparingly to highlight only important sections.**  
5. **For SEO and accessibility, prefer semantic elements like \`<strong>\` and \`<em>\` over purely stylistic ones like \`<b>\` and \`<i>\`.**  

---

## **Conclusion**  
Text formatting in HTML enhances the presentation of textual content. By understanding and using the right tags, you can make your webpage content more structured, readable, and accessible.  

### ðŸ”¥ Next, explore **CSS Styling** to further improve text appearance on your web pages!
`, cost: 20, isLocked: true, category: "HTML"
    },
    { title: "Lists", description: "Organize content using ordered, unordered, and definition lists.", content: "Lists help structure content in HTML...", cost: 30, isLocked: true, category: "HTML" },
    { title: "Links and Navigation", description: "Create hyperlinks and navigation menus.", content: "HTML allows linking between pages using...", cost: 40, isLocked: true, category: "HTML" },
    { title: "Images and Media", description: "Embed images, videos, and other multimedia elements.", content: "HTML supports multimedia embedding with...", cost: 50, isLocked: true, category: "HTML" },
    { title: "Tables", description: "Understand how to structure data using HTML tables.", content: "Tables in HTML are created using...", cost: 60, isLocked: true, category: "HTML" },
    { title: "Forms and Inputs", description: "Collect user input with forms, buttons, and input fields.", content: "HTML forms enable user input through...", cost: 70, isLocked: true, category: "HTML" },
    { title: "Semantic HTML", description: "Use semantic elements for better accessibility and SEO.", content: "Semantic HTML improves page structure...", cost: 80, isLocked: true, category: "HTML" },
    { title: "HTML Graphics", description: "Explore Canvas, SVG, and WebGL for rendering graphics.", content: "HTML5 provides graphics support through...", cost: 90, isLocked: true, category: "HTML" },
    { title: "Multimedia and APIs", description: "Learn about iframes, geolocation, and drag-and-drop.", content: "Modern HTML supports APIs such as...", cost: 100, isLocked: true, category: "HTML" },
    { title: "HTML5 Features", description: "Discover new form controls, local storage, and WebSockets.", content: "HTML5 introduces new features like...", cost: 110, isLocked: true, category: "HTML" },
    { title: "Accessibility", description: "Improve usability with ARIA roles, alt text, and tab indexing.", content: "Web accessibility ensures inclusivity through...", cost: 120, isLocked: true, category: "HTML" },
    { title: "Miscellaneous Topics", description: "Learn about comments, escape characters, and favicons.", content: "HTML includes many small but important...", cost: 130, isLocked: true, category: "HTML" },
    { title: "Best Practices", description: "Follow coding standards and responsive design principles.", content: "Best practices in HTML involve clean code...", cost: 140, isLocked: true, category: "HTML", hasChallenge: true },

    // css
    { title: "Introduction to CSS", description: "Learn the basics of Cascading Style Sheets.", content: "CSS is used to style and layout web pages...", cost: 20, isLocked: true, category: "CSS" },
    { title: "Selectors and Properties", description: "Understand how to select elements and apply styles.", content: "CSS selectors target HTML elements...", cost: 30, isLocked: true, category: "CSS" },
    { title: "Box Model", description: "Master the CSS box model for layout control.", content: "Every element in CSS is a box...", cost: 40, isLocked: true, category: "CSS" },
    { title: "Layout Techniques", description: "Explore different methods for creating layouts.", content: "CSS provides various layout techniques...", cost: 50, isLocked: true, category: "CSS" },
    { title: "Responsive Design", description: "Create layouts that adapt to different screen sizes.", content: "Responsive design ensures your site looks good on all devices...", cost: 60, isLocked: true, category: "CSS" },
    { title: "Flexbox", description: "Learn the Flexbox layout model for flexible containers.", content: "Flexbox is a powerful layout system...", cost: 70, isLocked: true, category: "CSS" },
    { title: "Grid Layout", description: "Use CSS Grid for two-dimensional layouts.", content: "CSS Grid provides a robust way to create complex layouts...", cost: 80, isLocked: true, category: "CSS" },
    { title: "Animations and Transitions", description: "Add dynamic effects to your web pages.", content: "CSS animations and transitions enhance user experience...", cost: 90, isLocked: true, category: "CSS" },
    { title: "Pseudo-Classes and Pseudo-Elements", description: "Target specific states and parts of elements.", content: "Pseudo-classes and pseudo-elements allow targeting special states...", cost: 100, isLocked: true, category: "CSS" },
    { title: "Best Practices", description: "Follow coding standards and performance optimization techniques.", content: "Best practices in CSS involve efficient selectors...", cost: 110, isLocked: true, category: "CSS", hasChallenge: true },

    { title: "Values and Types", description: "Work with primitives, objects, and type coercion.", content: "JavaScript values are primitives or objects. `typeof`, strict equality, and truthiness decide how those values behave in conditions.", cost: 20, isLocked: true, category: "JavaScript" },
    { title: "Functions and Scope", description: "Write functions and understand closures.", content: "Functions can be declarations or expressions. Inner functions keep access to the variables of the scope where they were created.", cost: 30, isLocked: true, category: "JavaScript" },
    { title: "Async JavaScript", description: "Handle promises and asynchronous work.", content: "Promises, `async`/`await`, and the event loop let JavaScript wait for network and timer work without blocking the call stack.", cost: 40, isLocked: true, category: "JavaScript" },

    { title: "Components and JSX", description: "Describe UI with components.", content: "A React component is a function that returns JSX. Props pass data in; the component decides what to render.", cost: 20, isLocked: true, category: "React" },
    { title: "State and Effects", description: "Store state and react to changes.", content: "`useState` keeps values between renders. `useEffect` runs after render when you need to sync with something outside React.", cost: 30, isLocked: true, category: "React" },
    { title: "Lists and Composition", description: "Render lists and share state.", content: "Lists need stable keys. Shared state belongs in the closest common parent so siblings stay in sync.", cost: 40, isLocked: true, category: "React" },

    { title: "The Node Runtime", description: "Run JavaScript outside the browser.", content: "Node.js executes JavaScript with V8 and exposes modules for files, networking, and the process environment.", cost: 20, isLocked: true, category: "Node.js" },
    { title: "Modules and Files", description: "Import code and read files.", content: "Node supports ESM and CommonJS. The `fs` module reads and writes files, and `path` builds paths that work on every OS.", cost: 30, isLocked: true, category: "Node.js" },
    { title: "The Event Loop", description: "See how async work is scheduled.", content: "Synchronous code runs first. Callbacks, promises, and timers are drained by the event loop afterward.", cost: 40, isLocked: true, category: "Node.js" },

    { title: "Routes", description: "Map HTTP methods to handlers.", content: "Express matches a method and path, then calls your handler with the request and response.", cost: 20, isLocked: true, category: "Express" },
    { title: "Middleware", description: "Run shared logic before a route.", content: "Middleware receives `req`, `res`, and `next`. Call `next()` to continue, or end the response early.", cost: 30, isLocked: true, category: "Express" },

    { title: "Documents", description: "Store JSON-like records in collections.", content: "MongoDB keeps documents in collections. A document is a set of fields, and `_id` identifies it.", cost: 20, isLocked: true, category: "MongoDB" },
    { title: "Queries", description: "Find and update documents.", content: "Filters select documents. Updates change matching fields without replacing the whole document unless you ask to.", cost: 30, isLocked: true, category: "MongoDB" },

    { title: "Python Basics", description: "Write variables, types, and simple scripts.", content: "Python uses indentation for blocks. Names point at objects, and the built-in types cover numbers, text, lists, and dictionaries.", cost: 0, isLocked: false, category: "Python" },
    { title: "Control Flow", description: "Branch and loop through data.", content: "`if`, `for`, and `while` decide which lines run. Iterating a list or range is the usual way to walk a sequence.", cost: 20, isLocked: true, category: "Python" },
    { title: "Functions and Modules", description: "Reuse code across files.", content: "Define functions with `def`. A module is a file you import so other scripts can call those functions.", cost: 30, isLocked: true, category: "Python" },

    { title: "Selecting Rows", description: "Read data with SELECT and WHERE.", content: "`SELECT` chooses columns. `WHERE` keeps the rows that match a condition. `ORDER BY` sorts the result.", cost: 20, isLocked: true, category: "SQL" },
    { title: "Joins", description: "Combine related tables.", content: "A join matches rows through a key. `INNER JOIN` keeps matches; `LEFT JOIN` keeps every row from the left table.", cost: 30, isLocked: true, category: "SQL" },

    { title: "Commits", description: "Record a snapshot of your work.", content: "Git stores commits as snapshots. Stage files, write a message, and the new commit points at the previous one.", cost: 20, isLocked: true, category: "Git" },
    { title: "Branches", description: "Work on a change without touching main.", content: "A branch is a movable pointer to a commit. Merge brings that line of work back together.", cost: 30, isLocked: true, category: "Git" },

    { title: "Images and Containers", description: "Package an app so it runs the same everywhere.", content: "An image is a read-only template. A container is a running instance of that image.", cost: 20, isLocked: true, category: "Docker" },
    { title: "Dockerfiles", description: "Describe how an image is built.", content: "A Dockerfile lists steps: base image, copy files, install dependencies, and the command that starts the process.", cost: 30, isLocked: true, category: "Docker" },

    { title: "Requests and Responses", description: "Understand how clients talk to servers.", content: "HTTP sends a method, a path, and headers. The server answers with a status code and a body.", cost: 20, isLocked: true, category: "HTTP & APIs" },
    { title: "REST Resources", description: "Design URLs around resources.", content: "A REST API names resources with nouns and uses methods for actions: GET to read, POST to create, PATCH to update.", cost: 30, isLocked: true, category: "HTTP & APIs" },

    { title: "Types", description: "Add types to JavaScript.", content: "TypeScript checks types before the code runs. Interfaces and type aliases describe the shape of objects.", cost: 20, isLocked: true, category: "TypeScript" },
    { title: "Narrowing", description: "Teach the compiler which type a value has.", content: "After a `typeof` check or a custom type guard, TypeScript narrows a union to the branch you proved.", cost: 30, isLocked: true, category: "TypeScript" },
];


export { usersData, tutorialsData };
