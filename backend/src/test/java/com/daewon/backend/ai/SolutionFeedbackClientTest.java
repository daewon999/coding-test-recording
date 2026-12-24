package com.daewon.backend.ai;

import com.daewon.backend.dto.FeedbackInput;
import org.junit.jupiter.api.Test;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.AssistantMessage;
import org.springframework.ai.chat.metadata.ChatResponseMetadata;
import org.springframework.ai.chat.metadata.DefaultUsage;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.chat.model.ChatResponse;
import org.springframework.ai.chat.model.Generation;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class SolutionFeedbackClientTest {
    private static final FeedbackInput INPUT = new FeedbackInput("최댓값 찾기", "return max(values);", "Java");
    private static final String CONTENT = """
            {"approach":"순회", "complexity":{"time":"O(n)","space":"O(1)","reasoning":"한 번 순회"},
             "improvements":[],"edgeCases":["빈 배열"],"limitations":["실행하지 않음"],
             "metrics":{"inputTokens":999999,"durationMs":999999}}
            """;

    @Test
    void usesResponseMetadataRatherThanGeneratedMetricsAndCallsModelOnce() {
        var model = mock(ChatModel.class);
        var metadata = ChatResponseMetadata.builder().model("test-model")
                .usage(new DefaultUsage(123, 45, 180)).build();
        when(model.call(any(Prompt.class))).thenReturn(response(CONTENT, metadata));

        var result = new SolutionFeedbackClient(ChatClient.builder(model).build()).generate(INPUT);

        assertThat(result.approach()).isEqualTo("순회");
        assertThat(result.metrics().inputTokens()).isEqualTo(123);
        assertThat(result.metrics().outputTokens()).isEqualTo(45);
        assertThat(result.metrics().totalTokens()).isEqualTo(180);
        assertThat(result.metrics().model()).isEqualTo("test-model");
        assertThat(result.metrics().durationMs()).isBetween(0L, 999998L);
        verify(model, times(1)).call(any(Prompt.class));
    }

    @Test
    void missingUsageIsUnknownRatherThanZero() {
        var model = mock(ChatModel.class);
        when(model.call(any(Prompt.class))).thenReturn(response(CONTENT, ChatResponseMetadata.builder().build()));

        var metrics = new SolutionFeedbackClient(ChatClient.builder(model).build()).generate(INPUT).metrics();

        assertThat(metrics.inputTokens()).isNull();
        assertThat(metrics.outputTokens()).isNull();
        assertThat(metrics.totalTokens()).isNull();
        assertThat(metrics.model()).isNull();
    }

    @Test
    void explicitZeroUsageRemainsZero() {
        var model = mock(ChatModel.class);
        when(model.call(any(Prompt.class))).thenReturn(response(CONTENT,
                ChatResponseMetadata.builder().usage(new DefaultUsage(0, 0, 0)).build()));

        var metrics = new SolutionFeedbackClient(ChatClient.builder(model).build()).generate(INPUT).metrics();

        assertThat(metrics.inputTokens()).isZero();
        assertThat(metrics.outputTokens()).isZero();
        assertThat(metrics.totalTokens()).isZero();
    }

    @Test
    void invalidAnalysisStillFailsAndDoesNotRetry() {
        var model = mock(ChatModel.class);
        when(model.call(any(Prompt.class))).thenReturn(response("{\"approach\":\"\"}", ChatResponseMetadata.builder().build()));

        assertThatThrownBy(() -> new SolutionFeedbackClient(ChatClient.builder(model).build()).generate(INPUT))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        failure -> assertThat(failure.getStatusCode().value()).isEqualTo(502));
        verify(model, times(1)).call(any(Prompt.class));
    }

    @Test
    void providerFailureRetainsSafeErrorResponse() {
        var model = mock(ChatModel.class);
        when(model.call(any(Prompt.class))).thenThrow(new RuntimeException("secret provider response"));

        assertThatThrownBy(() -> new SolutionFeedbackClient(ChatClient.builder(model).build()).generate(INPUT))
                .isInstanceOfSatisfying(ResponseStatusException.class, failure -> {
                    assertThat(failure.getStatusCode().value()).isEqualTo(502);
                    assertThat(failure.getMessage()).doesNotContain("secret provider response");
                });
    }

    private static ChatResponse response(String text, ChatResponseMetadata metadata) {
        return new ChatResponse(List.of(new Generation(new AssistantMessage(text))), metadata);
    }
}
