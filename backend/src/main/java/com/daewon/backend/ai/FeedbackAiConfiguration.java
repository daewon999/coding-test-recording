package com.daewon.backend.ai;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.openai.OpenAiChatModel;
import org.springframework.ai.openai.OpenAiChatOptions;
import org.springframework.ai.openai.api.OpenAiApi;
import org.springframework.core.env.Environment;
import org.springframework.core.retry.RetryPolicy;
import org.springframework.core.retry.RetryTemplate;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.DefaultResponseErrorHandler;
import org.springframework.web.client.RestClient;

@Component
public class FeedbackAiConfiguration {
    private final Environment environment;

    public FeedbackAiConfiguration(Environment environment) {
        this.environment = environment;
    }

    public ChatClient createClient() {
        boolean enabled = Boolean.parseBoolean(setting("app.ai.enabled", "AI_FEEDBACK_ENABLED", "true"));
        if (!enabled) return null;
        String apiKey = setting("app.ai.api-key", "GEMINI_API_KEY", "");
        String model = setting("app.ai.model", "GEMINI_MODEL", "gemini-3.5-flash-lite");
        if (apiKey.isBlank() || model.isBlank()) return null;

        var requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(5000);
        requestFactory.setReadTimeout(60000);
        var api = OpenAiApi.builder()
                .baseUrl("https://generativelanguage.googleapis.com")
                .completionsPath("/v1beta/openai/chat/completions")
                .apiKey(apiKey)
                .restClientBuilder(RestClient.builder().requestFactory(requestFactory))
                .responseErrorHandler(new DefaultResponseErrorHandler())
                .build();
        // OpenAI 호환 형식으로 Gemini에 요청한다.
        var options = OpenAiChatOptions.builder().model(model)
                .maxTokens(2500).reasoningEffort("minimal");
        var chatModel = OpenAiChatModel.builder()
                .openAiApi(api)
                .defaultOptions(options.build())
                .retryTemplate(new RetryTemplate(RetryPolicy.withMaxRetries(0)))
                .build();
        return ChatClient.builder(chatModel).build();
    }

    private String setting(String property, String variable, String fallback) {
        return environment.getProperty(property, environment.getProperty(variable, fallback));
    }
}
