CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    profile_image_url VARCHAR(500),
    timezone VARCHAR(100) NOT NULL DEFAULT 'UTC',
    daily_study_target_minutes INT NOT NULL DEFAULT 90,
    pomodoro_minutes INT NOT NULL DEFAULT 25,
    break_minutes INT NOT NULL DEFAULT 5,
    theme VARCHAR(20) NOT NULL DEFAULT 'dark',
    account_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE refresh_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    revoked BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE password_reset_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    used BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE learning_subjects (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    name VARCHAR(150) NOT NULL,
    description LONGTEXT,
    learning_goal LONGTEXT,
    start_date DATE,
    target_completion_date DATE,
    priority VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE learning_topics (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    subject_id BIGINT NOT NULL,
    parent_topic_id BIGINT,
    name VARCHAR(150) NOT NULL,
    description LONGTEXT,
    status VARCHAR(20) NOT NULL,
    target_date DATE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (subject_id) REFERENCES learning_subjects(id),
    FOREIGN KEY (parent_topic_id) REFERENCES learning_topics(id)
);

CREATE TABLE learning_tasks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    subject_id BIGINT,
    topic_id BIGINT,
    title VARCHAR(200) NOT NULL,
    description LONGTEXT,
    priority VARCHAR(20) NOT NULL,
    due_date DATE,
    estimated_minutes INT,
    actual_minutes INT,
    status VARCHAR(20) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (subject_id) REFERENCES learning_subjects(id),
    FOREIGN KEY (topic_id) REFERENCES learning_topics(id)
);

CREATE TABLE study_sessions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    subject_id BIGINT,
    topic_id BIGINT,
    task_id BIGINT,
    study_mode VARCHAR(30) NOT NULL,
    status VARCHAR(20) NOT NULL,
    started_at TIMESTAMP NOT NULL,
    paused_at TIMESTAMP,
    resumed_at TIMESTAMP,
    ended_at TIMESTAMP,
    paused_duration_seconds BIGINT NOT NULL DEFAULT 0,
    actual_duration_seconds BIGINT,
    notes LONGTEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (subject_id) REFERENCES learning_subjects(id),
    FOREIGN KEY (topic_id) REFERENCES learning_topics(id),
    FOREIGN KEY (task_id) REFERENCES learning_tasks(id)
);

CREATE TABLE learning_journals (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    subject_id BIGINT,
    study_session_id BIGINT,
    journal_date DATE NOT NULL,
    main_topic VARCHAR(200),
    subtopics LONGTEXT,
    learned LONGTEXT,
    practiced LONGTEXT,
    code_written LONGTEXT,
    problems_faced LONGTEXT,
    important_notes LONGTEXT,
    key_takeaways LONGTEXT,
    next_goals LONGTEXT,
    time_spent_minutes INT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (subject_id) REFERENCES learning_subjects(id),
    FOREIGN KEY (study_session_id) REFERENCES study_sessions(id)
);

CREATE TABLE coding_problems (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    subject_id BIGINT,
    title VARCHAR(200) NOT NULL,
    description LONGTEXT,
    category VARCHAR(50),
    difficulty VARCHAR(20),
    programming_language VARCHAR(30),
    problem_source VARCHAR(100),
    external_url VARCHAR(1000),
    tags LONGTEXT,
    expected_time_complexity VARCHAR(100),
    expected_space_complexity VARCHAR(100),
    status VARCHAR(20) NOT NULL,
    starter_code LONGTEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (subject_id) REFERENCES learning_subjects(id)
);

CREATE TABLE coding_attempts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    problem_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    source_code LONGTEXT,
    output LONGTEXT,
    explanation LONGTEXT,
    status VARCHAR(20),
    execution_time_ms INT,
    memory_kb INT,
    time_complexity VARCHAR(100),
    space_complexity VARCHAR(100),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (problem_id) REFERENCES coding_problems(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE daily_goals (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    goal_date DATE NOT NULL,
    target_minutes INT NOT NULL,
    achieved_minutes INT NOT NULL DEFAULT 0,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, goal_date),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE revision_schedules (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    subject_id BIGINT,
    topic_id BIGINT,
    title VARCHAR(200) NOT NULL,
    notes LONGTEXT,
    scheduled_for DATE NOT NULL,
    completed_at TIMESTAMP,
    custom_interval_days INT,
    status VARCHAR(20) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (subject_id) REFERENCES learning_subjects(id),
    FOREIGN KEY (topic_id) REFERENCES learning_topics(id)
);

CREATE TABLE notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    message LONGTEXT,
    link VARCHAR(500),
    read_at TIMESTAMP,
    dedupe_key VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, dedupe_key),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX idx_study_sessions_user_started ON study_sessions(user_id, started_at);
CREATE INDEX idx_tasks_user_due ON learning_tasks(user_id, due_date);
CREATE INDEX idx_journals_user_date ON learning_journals(user_id, journal_date);
CREATE INDEX idx_attempts_problem ON coding_attempts(problem_id, created_at);
CREATE INDEX idx_revisions_user_schedule ON revision_schedules(user_id, scheduled_for);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, read_at);
