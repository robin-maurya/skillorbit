package com.devtrack;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:skillorbit-test;MODE=MySQL;DB_CLOSE_DELAY=-1")
class SkillOrbitApplicationTests {

	@Test
	void contextLoads() {
	}

}
