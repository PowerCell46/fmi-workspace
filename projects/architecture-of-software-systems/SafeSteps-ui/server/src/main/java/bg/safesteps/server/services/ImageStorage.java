package bg.safesteps.server.services;

import org.springframework.web.multipart.MultipartFile;

// The seam where object storage plugs in later; the mock implementation writes to a local folder.
public interface ImageStorage {

    String store(MultipartFile image);
}
