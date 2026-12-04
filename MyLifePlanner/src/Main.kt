import java.nio.file.Files
import java.nio.file.Path
import java.nio.file.StandardCopyOption
import java.time.LocalDate
import java.util.Properties
import java.util.UUID

data class Task(
    val id: String = UUID.randomUUID().toString(),
    val name: String,
    val date: String = LocalDate.now().toString(),
    var time: String = "",
    var priority: Boolean = false,
    var completed: Boolean = false
)

val storage: Path = Path.of("planner.properties")

fun main() {
    val tasks = try {
        loadTasks()
    } catch (error: Exception) {
        println("Could not read your saved planner: ${error.message}")
        println("Stopped to avoid replacing your existing data.")
        return
    }

    migrateLegacyTimes(tasks)

    println("=== MY LIFE PLANNER ===")
    println("Type a task to capture it immediately.")
    println("Commands:")
    println("  today")
    println("  focus <task name>")
    println("  schedule <task name>")
    println("  done <task name>")
    println("  delete <task name>")
    println("  exit")

    showToday(tasks)

    while (true) {
        print("\n> ")
        val input = readlnOrNull()?.trim() ?: return

        if (input.isBlank()) continue
        if (input.equals("exit", true)) return

        if (input.equals("today", true)) {
            showToday(tasks)
            continue
        }

        // Work on a copy: only keep changes if saving succeeds.
        val updated = tasks.map { it.copy() }.toMutableList()

        val changed = when {
            input.startsWith("focus ", true) ->
                updateTask(updated, input.substring(6), "focus")

            input.startsWith("schedule ", true) ->
                updateTask(updated, input.substring(9), "schedule")

            input.startsWith("done ", true) ->
                updateTask(updated, input.substring(5), "done")

            input.startsWith("delete ", true) ->
                updateTask(updated, input.substring(7), "delete")

            else -> {
                val exists = updated.any {
                    it.date == LocalDate.now().toString() &&
                            it.name.equals(input, true)
                }

                if (exists) {
                    println("That task is already in today's plan.")
                    false
                } else {
                    val extractedTime = Regex("""\b([01]\d|2[0-3]):[0-5]\d\b""")
                        .find(input)
                        ?.value ?: ""

                    val cleanName = Regex("""\b([01]\d|2[0-3]):[0-5]\d\b""")
                        .replace(input, "")
                        .replace(Regex("""\s+"""), " ")
                        .trim()

                    if (cleanName.isBlank()) {
                        println("Please provide a task name.")
                        false
                    } else {
                        updated.add(Task(name = cleanName, time = extractedTime))
                        true
                    }
                }
            }
        }

        if (changed) {
            try {
                saveTasks(updated)
                tasks.clear()
                tasks.addAll(updated)
                println("Saved.")
            } catch (error: Exception) {
                println("Could not save: ${error.message}")
                println("Your change was not kept. Please try again.")
            }
        }
    }
}

fun updateTask(
    tasks: MutableList<Task>,
    name: String,
    action: String
): Boolean {
    val today = LocalDate.now().toString()
    val task = tasks.find {
        it.date == today && it.name.equals(name.trim(), true)
    }

    if (task == null) {
        println("Task not found in today's plan. Use its full name.")
        return false
    }

    when (action) {
        "done" -> {
            if (task.completed) {
                println("Already completed.")
                return false
            }
            task.completed = true
        }

        "focus" -> {
            if (task.completed) {
                println("That task is already completed.")
                return false
            }

            if (task.priority) {
                task.priority = false
            } else {
                val priorities = tasks.count {
                    it.date == today && it.priority && !it.completed
                }

                if (priorities >= 3) {
                    println("You already have three priorities.")
                    println("Use focus on an existing priority to remove it.")
                    return false
                }

                task.priority = true
            }
        }

        "delete" -> {
            tasks.remove(task)
        }

        "schedule" -> {
            print("Time (HH:mm), or Enter to remove its time: ")
            val time = readlnOrNull()?.trim() ?: return false

            val validTime =
                Regex("([01][0-9]|2[0-3]):[0-5][0-9]")

            if (time.isNotEmpty() && !validTime.matches(time)) {
                println("Invalid time. Nothing changed.")
                return false
            }

            task.time = time
        }
    }

    return true
}

fun migrateLegacyTimes(tasks: MutableList<Task>) {
    val timePattern = Regex("""\b(?:[01]\d|2[0-3]):[0-5]\d\b""")
    var changed = false

    val migrated = tasks.map { task ->
        if (task.time.isBlank()) {
            val match = timePattern.find(task.name)

            if (match != null) {
                changed = true

                task.copy(
                    name = timePattern.replace(task.name, "")
                        .replace(Regex("""\s+"""), " ")
                        .trim(),
                    time = match.value
                )
            } else {
                task
            }
        } else {
            val cleanedName = Regex("""\s+from\s+to$""", RegexOption.IGNORE_CASE)
                .replace(task.name, "")
                .trim()

            if (cleanedName != task.name) {
                changed = true
                task.copy(name = cleanedName)
            } else {
                task
            }
        }
    }.toMutableList()

    if (changed) {
        try {
            saveTasks(migrated)
            tasks.clear()
            tasks.addAll(migrated)
            println("Existing task times migrated successfully.")
        } catch (error: Exception) {
            println("Migration could not be saved: ${error.message}")
            println("Original task data remains unchanged.")
        }
    }
}
fun showToday(tasks: List<Task>) {
    val today = LocalDate.now().toString()
    val todaysTasks = tasks.filter { it.date == today }

    println("\nTODAY - $today")

    if (todaysTasks.isEmpty()) {
        println("Nothing planned. Type a task to capture it.")
        return
    }

    val priorities = todaysTasks.filter {
        it.priority && !it.completed
    }
    val pending = todaysTasks.filter { !it.completed }

    printSection("TOP PRIORITIES", priorities)
    printSection(
        "SCHEDULED",
        pending.filter { it.time.isNotEmpty() }.sortedBy { it.time }
    )
    printSection(
        "UNSCHEDULED",
        pending.filter { it.time.isEmpty() }
    )
    printSection("COMPLETED", todaysTasks.filter { it.completed })

    println("\nCompleted: ${todaysTasks.count { it.completed }} of ${todaysTasks.size}")
}

fun printSection(title: String, tasks: List<Task>) {
    if (tasks.isEmpty()) return

    println("\n$title")

    for (task in tasks) {
        val mark = if (task.completed) "[x]" else "[ ]"
        val time = if (task.time.isEmpty()) "" else "${task.time} | "
        println("$mark $time${task.name}")
    }
}

fun saveTasks(tasks: List<Task>) {
    val data = Properties()
    data.setProperty("ids", tasks.joinToString(",") { it.id })

    for (task in tasks) {
        data.setProperty("${task.id}.name", task.name)
        data.setProperty("${task.id}.date", task.date)
        data.setProperty("${task.id}.time", task.time)
        data.setProperty("${task.id}.priority", task.priority.toString())
        data.setProperty("${task.id}.completed", task.completed.toString())
    }

    val temporary = storage.resolveSibling("planner.properties.tmp")

    Files.newOutputStream(temporary).use {
        data.store(it, "MyLifePlanner")
    }

    Files.move(
        temporary,
        storage,
        StandardCopyOption.REPLACE_EXISTING
    )
}

fun loadTasks(): MutableList<Task> {
    if (!Files.exists(storage)) return mutableListOf()

    val data = Properties()
    Files.newInputStream(storage).use { data.load(it) }

    return data.getProperty("ids", "")
        .split(",")
        .filter { it.isNotBlank() }
        .map { id ->
            Task(
                id = id,
                name = requireNotNull(data.getProperty("$id.name")),
                date = requireNotNull(data.getProperty("$id.date")),
                time = data.getProperty("$id.time", ""),
                priority = data.getProperty("$id.priority", "false").toBoolean(),
                completed = data.getProperty("$id.completed", "false").toBoolean()
            )
        }
        .toMutableList()
}