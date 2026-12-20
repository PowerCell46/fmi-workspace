package bg.safesteps.server.repositories;

import bg.safesteps.server.models.FiledProblem;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.stereotype.Repository;

@Repository
public class InMemoryFiledProblemRepository {

    private final List<FiledProblem> filedProblems = new CopyOnWriteArrayList<>();

    public FiledProblem save(FiledProblem filedProblem) {
        filedProblems.add(filedProblem);

        return filedProblem;
    }
}
