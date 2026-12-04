package com.revisia.auth_service.seed;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.revisia.auth_service.entity.User;
import com.revisia.auth_service.enums.Role;
import com.revisia.auth_service.repository.UserRepository;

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

        for (int i = (int) existing + 1; i <= 30; i++) {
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
        List<Long> ids = new ArrayList<>();
        for (User student : saved) {
            if (student != null && student.getId() != null) {
                ids.add(student.getId());
            }
        }

        if (!ids.isEmpty()) {
            long min = ids.stream().mapToLong(Long::longValue).min().orElse(0);
            long max = ids.stream().mapToLong(Long::longValue).max().orElse(0);
            System.out.println(">>> Seeded " + saved.size() + " students, ids " + min + " to " + max + " (password: 1234)");
        } else {
            System.out.println(">>> Seeded " + saved.size() + " students (password: 1234)");
        }
    }
}