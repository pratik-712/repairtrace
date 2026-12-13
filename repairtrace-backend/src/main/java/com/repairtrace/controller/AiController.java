
package com.repairtrace.controller;

import com.repairtrace.service.AiService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private static final Logger logger =
            LoggerFactory.getLogger(AiController.class);

    private final AiService aiService;

    public AiController(AiService aiService) {
        this.aiService = aiService;
    }

    @PostMapping("/chat")
    public ResponseEntity<Map<String, String>> chat(
            @RequestBody Map<String, String> request) {

        String question = request.get("question");

        if (question == null || question.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Please enter a question."));
        }

        try {
            String answer = aiService.askRepairTrace(question.trim());

            return ResponseEntity.ok(Map.of("answer", answer));

        } catch (Exception e) {
            logger.error("RepairTrace AI request failed", e);

            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(Map.of(
                            "error",
                            "RepairTrace AI is temporarily unavailable. Check backend logs."
                    ));
        }
    }
}
