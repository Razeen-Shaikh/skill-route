import { RoadmapType } from "@/generated/prisma";

export type SeedRoadmapStep = {
    key: string;
    title: string;
    description: string;
    parentKey?: string;
    order: number;
};

export type SeedRoadmap = {
    title: string;
    description: string;
    category: string;
    type: RoadmapType;
    steps: SeedRoadmapStep[];
};

export const stackRoadmaps: SeedRoadmap[] = [
    {
        title: "MERN Stack",
        description: "One path from a web page to a full MERN app: HTML, CSS, JavaScript, Git, React, HTTP, Node.js, Express, and MongoDB.",
        category: "Full Stack",
        type: RoadmapType.MERN,
        steps: [
            { key: "html", title: "HTML", description: "Structure pages with semantic HTML.", order: 1 },
            { key: "css", title: "CSS", description: "Lay out and style those pages.", parentKey: "html", order: 1 },
            { key: "js", title: "JavaScript", description: "Learn the language shared by the whole stack.", parentKey: "css", order: 1 },
            { key: "git", title: "Git", description: "Save your work and collaborate with branches.", parentKey: "js", order: 1 },
            { key: "react", title: "React", description: "Build the interface from components.", parentKey: "git", order: 1 },
            { key: "http", title: "HTTP & APIs", description: "Learn how the browser talks to a server.", parentKey: "react", order: 1 },
            { key: "node", title: "Node.js", description: "Run JavaScript on the server.", parentKey: "http", order: 1 },
            { key: "express", title: "Express", description: "Build the JSON API the React app will call.", parentKey: "node", order: 1 },
            { key: "mongo", title: "MongoDB", description: "Store the application data in documents.", parentKey: "express", order: 1 },
        ],
    },
    {
        title: "MEAN Stack",
        description: "One path from a web page to a typed API: HTML, CSS, JavaScript, Git, TypeScript, HTTP, Node.js, Express, and MongoDB.",
        category: "Full Stack",
        type: RoadmapType.MEAN,
        steps: [
            { key: "html", title: "HTML", description: "Structure pages with semantic HTML.", order: 1 },
            { key: "css", title: "CSS", description: "Lay out and style those pages.", parentKey: "html", order: 1 },
            { key: "js", title: "JavaScript", description: "Learn the language shared by the whole stack.", parentKey: "css", order: 1 },
            { key: "git", title: "Git", description: "Save your work and collaborate with branches.", parentKey: "js", order: 1 },
            { key: "ts", title: "TypeScript", description: "Add types before building the client.", parentKey: "git", order: 1 },
            { key: "http", title: "HTTP & APIs", description: "Learn how the browser talks to a server.", parentKey: "ts", order: 1 },
            { key: "node", title: "Node.js", description: "Run JavaScript on the server.", parentKey: "http", order: 1 },
            { key: "express", title: "Express", description: "Build the JSON API the client will call.", parentKey: "node", order: 1 },
            { key: "mongo", title: "MongoDB", description: "Store the application data in documents.", parentKey: "express", order: 1 },
        ],
    },
    {
        title: "Frontend",
        description: "One path through the interface: HTML, CSS, JavaScript, Git, React, and TypeScript.",
        category: "Web Development",
        type: RoadmapType.FRONTEND,
        steps: [
            { key: "html", title: "HTML", description: "Structure accessible web pages.", order: 1 },
            { key: "css", title: "CSS", description: "Lay out and style the page.", parentKey: "html", order: 1 },
            { key: "js", title: "JavaScript", description: "Add behavior in the browser.", parentKey: "css", order: 1 },
            { key: "git", title: "Git", description: "Save the interface and work in branches.", parentKey: "js", order: 1 },
            { key: "react", title: "React", description: "Compose interfaces from components.", parentKey: "git", order: 1 },
            { key: "ts", title: "TypeScript", description: "Add types to the React app.", parentKey: "react", order: 1 },
        ],
    },
    {
        title: "Backend",
        description: "One path from the language to a running API: JavaScript, Git, HTTP, Node.js, Express, SQL, MongoDB, and Docker.",
        category: "Web Development",
        type: RoadmapType.BACKEND,
        steps: [
            { key: "js", title: "JavaScript", description: "Learn the language the server will run.", order: 1 },
            { key: "git", title: "Git", description: "Save the API and work in branches.", parentKey: "js", order: 1 },
            { key: "http", title: "HTTP & APIs", description: "Understand requests, responses, and REST.", parentKey: "git", order: 1 },
            { key: "node", title: "Node.js", description: "Run JavaScript on the server.", parentKey: "http", order: 1 },
            { key: "express", title: "Express", description: "Route requests and return JSON.", parentKey: "node", order: 1 },
            { key: "sql", title: "SQL", description: "Query relational data with filters and joins.", parentKey: "express", order: 1 },
            { key: "mongo", title: "MongoDB", description: "Store JSON-like documents for the API.", parentKey: "sql", order: 1 },
            { key: "docker", title: "Docker", description: "Package the API so it runs the same everywhere.", parentKey: "mongo", order: 1 },
        ],
    },
    {
        title: "Data Science",
        description: "One path from Python to the data: learn the language, then query it with SQL.",
        category: "Data",
        type: RoadmapType.DATA_SCIENCE,
        steps: [
            { key: "python", title: "Python", description: "Write the scripts used to explore data.", order: 1 },
            { key: "sql", title: "SQL", description: "Query the data where it already lives.", parentKey: "python", order: 1 },
        ],
    },
    {
        title: "Machine Learning",
        description: "One path for the lessons available here: Python, SQL, Git, and Docker.",
        category: "Data",
        type: RoadmapType.MACHINE_LEARNING,
        steps: [
            { key: "python", title: "Python", description: "Prepare data and run experiments.", order: 1 },
            { key: "sql", title: "SQL", description: "Query the data those experiments need.", parentKey: "python", order: 1 },
            { key: "git", title: "Git", description: "Version the experiments and review changes.", parentKey: "sql", order: 1 },
            { key: "docker", title: "Docker", description: "Package an experiment so it runs the same everywhere.", parentKey: "git", order: 1 },
        ],
    },
    {
        title: "Mobile",
        description: "One path through the interface lessons that exist today: HTML, CSS, JavaScript, React, and Git.",
        category: "Mobile Development",
        type: RoadmapType.MOBILE,
        steps: [
            { key: "html", title: "HTML", description: "Structure the screens the app will show.", order: 1 },
            { key: "css", title: "CSS", description: "Lay out those screens.", parentKey: "html", order: 1 },
            { key: "js", title: "JavaScript", description: "Add behavior before moving to React.", parentKey: "css", order: 1 },
            { key: "react", title: "React", description: "Build the interface from components.", parentKey: "js", order: 1 },
            { key: "git", title: "Git", description: "Save the app and work in branches.", parentKey: "react", order: 1 },
        ],
    },
    {
        title: "DevOps",
        description: "One path through the lessons available here: Git, then Docker.",
        category: "Infrastructure",
        type: RoadmapType.DEVOPS,
        steps: [
            { key: "git", title: "Git", description: "Version code and review changes.", order: 1 },
            { key: "docker", title: "Docker", description: "Package an app and its dependencies.", parentKey: "git", order: 1 },
        ],
    },
];
