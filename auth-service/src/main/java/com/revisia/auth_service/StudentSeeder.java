package com.revisia.auth_service;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Component
public class StudentSeeder implements CommandLineRunner {

    private static final String[] FIRST = {"Amine", "Yasmine", "Karim", "Lina", "Sofiane", "Nour", "Rayan",
            "Ines", "Mehdi", "Sara", "Walid", "Amel", "Anis", "Meriem", "Bilal", "Hana", "Zakaria", "Imane",
            "Fares", "Rania"};
    private static final String[] LAST = {"Benali", "Boudiaf", "Messaoudi", "Hamidi", "Cherif", "Belkacem",
            "Saadi", "Mansouri", "Ouali", "Brahimi", "Khelifi", "Zerrouki", "Taleb", "Slimani", "Haddad"};

    private final UserRepository repo;
    private final PasswordEncoder encoder;

    public StudentSeeder(UserRepository repo, PasswordEncoder encoder) {
        this.repo = repo;
        this.encoder = encoder;
    }

    @Override
    public void run(String... args) {
        long existing = repo.findAll().stream()
                .filter(u -> u.getEmail() != null && u.getEmail().endsWith("@student.test"))
                .count();
        if (existing >= 30) return;

        Random rnd = new Random();
        String hash = encoder.encode("1234");   // same password for every test student
        List<User> students = new ArrayList<>();

        for (int i = 1; i <= 30; i++) {
            String first = FIRST[rnd.nextInt(FIRST.length)];
            String last = LAST[rnd.nextInt(LAST.length)];
            User u = new User();
            u.setName(first + " " + last);
            u.setEmail((first + "." + last + "." + i).toLowerCase() + "@student.test");
            u.setPassword(hash);
            u.setRole(Role.STUDENT);
            students.add(u);
        }

        List<User> saved = repo.saveAll(students);
        long min = saved.stream().mapToLong(User::getId).min().orElse(0);
        long max = saved.stream().mapToLong(User::getId).max().orElse(0);
        System.out.println(">>> Seeded 30 students, ids " + min + " to " + max + " (password: 1234)");
    }
}