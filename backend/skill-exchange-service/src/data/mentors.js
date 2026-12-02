// Seed mentors for the prototype (in-memory; replace with a database table later).
// proficiency: topic id -> 0-100, how strong the mentor is on that topic.
// Topic ids match backend/testing-engine/src/data/learningPaths.js exactly.
// hours: local-time hours at which the mentor offers one-hour slots.

export const mentors = [
  { id: "m1", name: "Aditi Reddy", headline: "3rd-year CSE, Python & DSA", rating: 4.9, ratings_count: 28, sessions_completed: 28, hours: [10, 16, 19],
    proficiency: { variables: 95, for_loops: 92, while_loops: 90, functions: 90, recursion: 88, arrays_lists: 85, linked_lists: 80 } },
  { id: "m2", name: "Rahul Kumar", headline: "Frontend intern, React & JavaScript", rating: 4.8, ratings_count: 41, sessions_completed: 41, hours: [11, 17, 20],
    proficiency: { html_basics: 95, css_basics: 92, responsive_design: 88, javascript_fundamentals: 90, dom_manipulation: 86, rest_api_basics: 78, functions: 80 } },
  { id: "m3", name: "Sara Nair", headline: "DevOps enthusiast, Linux & shell", rating: 4.6, ratings_count: 15, sessions_completed: 15, hours: [9, 15, 18],
    proficiency: { linux: 93, files_directories: 90, permissions: 88, pipes_redirection: 86, shell_scripting: 84, linux_processes: 82 } },
  { id: "m4", name: "Karthik Rao", headline: "Database & SQL tutor", rating: 4.7, ratings_count: 22, sessions_completed: 22, hours: [12, 16, 21],
    proficiency: { dbms_fundamentals: 92, tables_keys: 90, sql_basics: 93, filtering_sorting: 88, joins: 90, normalization: 84, transactions: 80 } },
  { id: "m5", name: "Meera Iyer", headline: "Algorithms & problem solving", rating: 4.9, ratings_count: 35, sessions_completed: 35, hours: [10, 14, 19],
    proficiency: { time_space_complexity: 92, dsa_arrays: 90, linked_lists: 90, stacks_queues: 88, trees_bst: 86, graphs: 82, recursion: 90, problem_solving_patterns: 80 } },
  { id: "m6", name: "Vikram Singh", headline: "OS & networking, final year", rating: 4.4, ratings_count: 9, sessions_completed: 9, hours: [13, 18],
    proficiency: { os_fundamentals: 90, processes_threads: 88, cpu_scheduling: 85, deadlocks: 82, networking_fundamentals: 88, osi_tcp: 85, http_https: 84, ip_addressing: 78 } },
  { id: "m7", name: "Ananya Das", headline: "Python beginner-friendly mentor", rating: 4.5, ratings_count: 12, sessions_completed: 12, hours: [9, 12, 17],
    proficiency: { variables: 80, operators: 78, conditions: 78, for_loops: 75, while_loops: 74, functions: 72, strings: 70 } },
  { id: "m8", name: "Imran Sheikh", headline: "Full-stack developer", rating: 4.6, ratings_count: 18, sessions_completed: 18, hours: [15, 19, 21],
    proficiency: { javascript_fundamentals: 88, dom_manipulation: 84, rest_api_basics: 90, http_https: 80, sql_basics: 76, functions: 82 } },
];

export function findMentor(id) {
  return mentors.find((m) => m.id === id);
}
