package bg.safesteps.server.services;

import bg.safesteps.server.exceptions.ImageStorageException;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class LocalImageStorage implements ImageStorage {

    private final Path directory;

    public LocalImageStorage(@Value("${safesteps.storage.directory}") Path directory) {
        this.directory = directory;
    }

    @Override
    public String store(MultipartFile image) {
        String fileName = UUID.randomUUID() + extensionOf(image);

        try {
            Files.createDirectories(directory);
            image.transferTo(directory.resolve(fileName).toAbsolutePath());

        } catch (IOException ex) {
            throw new ImageStorageException(ex);
        }

        return "/uploads/" + fileName;
    }

    private String extensionOf(MultipartFile image) {
        return ImageRules.PNG_CONTENT_TYPE.equals(image.getContentType()) ? ".png" : ".jpg";
    }
}
