package com.email.writer.app;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Map;

@Service
public class EmailGeneratorService {

    private final WebClient webClient;
    @Value("${gemini.api.url}")
    private String geminiApiUrl;

    @Value("${gemini.api.key}")
    private String geminiApikey;

    public EmailGeneratorService(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.build();
    }

    public  String generateEmailReply(EmailRequest emailRequest){
    //  Build the prompt
    String prompt = buildPrompt(emailRequest);
    //craft a request
    Map<String,Object> requestBody = Map.of(
            "contents",new Object[]{
                Map.of("parts",new Object[]{
                   Map.of("text",prompt)
                })

            }

            );

    //Do request and get response
        //request
  String response = webClient.post()
          .uri(geminiApiUrl + geminiApikey)
          .header("Content-Type","application/json")
          .bodyValue(requestBody)
          .retrieve()

          .bodyToMono(String.class)
          .block();

    // extract response and Return response
        return extractResponseContent(response);
}

    private String extractResponseContent(String response) {
        try{
            ObjectMapper mapper = new ObjectMapper();
            JsonNode rootNode = mapper.readTree(response);
            return rootNode.path("candidates")
                    .get(0)
                    .path("content")
                    .path("parts")
                    .get(0)
                    .path("text")
                    .asText();
        } catch (Exception e) {
            return "Error processing request: "+e.getMessage();
        }
    }

    private String buildPrompt(EmailRequest emailRequest) {
    StringBuilder prompt = new StringBuilder();
    prompt.append("Generate a well structured professional email reply for the following email content.please don't generate a subject line");
    if(emailRequest.getTone()!=null && !emailRequest.getTone().isEmpty() ){
prompt.append("use a ").append(emailRequest.getTone()).append("tone");
    }
    prompt.append("\nOriginal email: \n").append(emailRequest.getEmailContent());

    return prompt.toString();
    }


}
