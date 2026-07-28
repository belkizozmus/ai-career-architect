package com.aicareer.architect.dto.response;

import lombok.Data;
import java.util.List;

@Data
public class GeneralRoadmapCategory {
    private String title;
    private String description;
    private List<GeneralRoadmapItem> items;
}