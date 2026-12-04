package com.revisia.quiz_service.grpc;

import com.revisia.grpc.AnswerKeyReply;
import com.revisia.grpc.AnswerKeyRequest;
import com.revisia.grpc.QuestionKey;
import com.revisia.grpc.QuizAnswersGrpc;
import com.revisia.quiz_service.entity.Question;
import com.revisia.quiz_service.enums.QuizStatus;
import com.revisia.quiz_service.repository.QuizRepository;

import io.grpc.stub.StreamObserver;
import org.springframework.grpc.server.service.GrpcService;

@GrpcService
public class QuizAnswersService extends QuizAnswersGrpc.QuizAnswersImplBase {

    private final QuizRepository repo;

    public QuizAnswersService(QuizRepository repo) {
        this.repo = repo;
    }

    @Override
    public void getAnswerKey(AnswerKeyRequest request, StreamObserver<AnswerKeyReply> out) {
        AnswerKeyReply.Builder reply = AnswerKeyReply.newBuilder();

        repo.findById(request.getQuizId()).ifPresent(quiz -> {
            reply.setFound(true);
            reply.setPublished(quiz.getStatus() == QuizStatus.PUBLISHED);
            for (Question q : quiz.getQuestions()) {
                reply.addQuestions(QuestionKey.newBuilder()
                        .setQuestionId(q.getId())
                        .setText(q.getText())
                        .setCorrectIndex(q.getCorrectIndex())
                        .setExplanation(q.getExplanation() == null ? "" : q.getExplanation()));
            }
        });

        out.onNext(reply.build());
        out.onCompleted();
    }
}