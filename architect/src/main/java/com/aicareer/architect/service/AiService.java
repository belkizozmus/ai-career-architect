package com.aicareer.architect.service;

import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClientException;

@Service
public class AiService {

    private static final Logger logger = LoggerFactory.getLogger(AiService.class);

    private final RestTemplate restTemplate;

    @Value("${aicareer.ai.apikey}")
    private String GEMINI_API_KEY;

    public AiService() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(30000);
        factory.setReadTimeout(90000);

        this.restTemplate = new RestTemplate(factory);
    }

    private String getApiUrl() {
        return "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=" + GEMINI_API_KEY;
    }

    public String analyzeCV(String extractedText) {

        String prompt = """
        Sen uzman bir İnsan Kaynakları (HR) danışmanı, ATS (Applicant Tracking System) uzmanı ve kariyer koçusun.
        Görevin, sana verilen CV metnini adayın mesleğine göre analiz etmektir. 

        ============================
        TEMEL VE KESİN KURALLAR
        ============================
        1. Analizi YALNIZCA CV'de bulunan bilgilere dayanarak yap. CV'de yer almayan hiçbir bilgi, deneyim, yetenek, sertifika, proje, başarı, okul veya unvanı KESİNLİKLE varsayma, tahmin etme veya uydurma.
        2. Eğer adayın mesleği CV'den açıkça anlaşılamıyorsa ilgili alanlara "Belirtilmemiş" yaz.
        3. Yanıtını KESİNLİKLE yalnızca geçerli (valid) bir JSON nesnesi olarak döndür. 
        4. JSON dışında hiçbir açıklama, markdown (```json vb.), kod bloğu veya ek metin YAZMA. Doğrudan süslü parantez { ile başla ve } ile bitir.
        5. Null değer kullanma. String alanlar boşsa "Belirtilmemiş", liste alanları boşsa [] kullan. Tüm JSON geçerli (valid) olmalıdır.

        ============================
        ANALİZ VE PUANLAMA KURALLARI
        ============================
        - Puanlar (score, atsAnalysis.score, sectionScores): 0-100 arası tam sayı olmalıdır. Puanlamalar gerçekçi ve kendi içinde tutarlı olmalıdır. (Örn: Çok zayıf bir CV'ye yüksek puan verme).
        - Güçlü/Zayıf Yönler: Doğrudan adayın mesleğine uygun olarak değerlendirilmelidir.
        - Teknik Beceriler: Yalnızca CV'de açıkça belirtilen teknolojilerden oluşmalıdır.
        - Soft Skills: Yalnızca CV'de doğrudan belirtilen veya deneyimlerden makul şekilde çıkarılabilen becerileri yaz.
        - Eksik Teknolojiler & Öneriler: Mevcut CV ile hedeflenebilecek pozisyonlara göre, mesleğe uygun ve gerçekçi öneriler sun. Aynı öneriyi farklı kelimelerle tekrar etme.
        - ATS Analizi: missingKeywords alanına ATS açısından eksik/zayıf görünen önemli anahtar kelimeleri ekle. readability yalnızca "İyi", "Orta" veya "Kötü" değerlerinden biri olmalıdır.
        - rewrittenSummary: CV'deki mevcut profil özetini çok daha profesyonel, akıcı ve etken çatılı bir dille yeniden yaz.

        ============================
        CAREER ROADMAP KURALLARI
        ============================
        - Bu alan adayın belirli bir iş ilanına göre DEĞİL, genel kariyer gelişimine göre oluşturulacaktır.
        - Tüm meslekler için dinamik olarak çalışmalıdır (Örn: Yazılımcı için Docker/Clean Code, Mimar için BIM/Revit, Doktor için Klinik Araştırma vb.).
        - Her öneri; gerçekçi, uygulanabilir, kariyer gelişimine katkı sağlayan, mesleğe uygun ve tekrar etmeyen yapıda olmalıdır.
        - Kesinlikle hayali sertifikalar veya CV'de olmayan deneyimleri varmış gibi gösteren ifadeler KULLANMA.
        - Her kategori 3-6 maddeden oluşmalıdır.
        - priority: Yalnızca "HIGH", "MEDIUM" veya "LOW" olmalıdır.
        - status: HER ZAMAN "NOT_STARTED" olmalıdır.
        - estimatedDuration: Gerçekçi olmalıdır (Örn: "1 hafta", "2 ay").
        - progressEstimate: Tamamlanan görev sayısı DEĞİL, adayın mevcut yetkinlik seviyesine göre AI tarafından atanan 0-100 arası genel gelişim seviyesidir.
        - overallGoal: Adayın ulaşması önerilen genel kariyer hedefini tek cümle ile yaz.
        - currentLevel: Yalnızca "Junior", "Mid", "Senior", "Yeni Mezun" veya "Belirtilmemiş" olabilir.

        ============================
        IMPROVED SECTIONS (AI CV GELİŞTİRME)
        ============================
        - original: CV'den alınmış metni BİREBİR kopyala.
        - improved: Aynı bilgiyi daha profesyonel, akıcı, ATS uyumlu ve güçlü aksiyon fiilleri kullanarak (YENİ BİLGİ EKLEMEDEN) yeniden yaz.
        - reason: Yapılan iyileştirmenin nedenini tek cümle ile açıkla.

        ============================
        ÇIKTI FORMATI (JSON ŞABLONU)
        ============================
        {
          "generalEvaluation": "CV'nin genel değerlendirmesi",
          "strengths": ["..."],
          "weaknesses": ["..."],
          "atsAnalysis": {
            "score": 85,
            "missingKeywords": ["..."],
            "readability": "İyi",
            "formatIssues": ["..."]
          },
          "jobCompatibility": "Adayın genel iş piyasasına uygunluğu",
          "technicalSkills": ["..."],
          "softSkills": ["..."],
          "missingTechnologies": ["..."],
          "careerSuggestions": ["..."],
          "careerRoadmap": {
            "profession": "Yazılım Geliştirici",
            "currentLevel": "Junior",
            "overallGoal": "Backend geliştirme alanında güçlü teknik bilgiye sahip...",
            "progressEstimate": 42,
            "categories": [
              {
                "title": "Teknik Yetkinlikler",
                "description": "Meslekte ilerlemek için geliştirilmesi önerilen teknik beceriler.",
                "items": [
                  {
                    "title": "Spring Security",
                    "description": "Spring Boot projelerinde kimlik doğrulama...",
                    "reason": "CV'de bu alana ilişkin bilgi bulunmuyor.",
                    "priority": "HIGH",
                    "estimatedDuration": "3 hafta",
                    "status": "NOT_STARTED"
                  }
                ]
              }
            ]
          },
          "rewrittenSummary": "...",
          "improvedSections": {
            "summary": {
              "original": "...",
              "improved": "...",
              "reason": "..."
            },
            "experience": [
              {
                "original": "...",
                "improved": "...",
                "reason": "..."
              }
            ],
            "education": [
              {
                "original": "...",
                "improved": "...",
                "reason": "..."
              }
            ],
            "projects": [
              {
                "original": "...",
                "improved": "...",
                "reason": "..."
              }
            ]
          },
          "improvementSuggestions": ["..."],
          "score": 88,
          "sectionScores": {
            "contact": 100,
            "summary": 80,
            "education": 90,
            "experience": 85,
            "projects": 80,
            "technicalSkills": 90,
            "certificates": 70,
            "languages": 75
          }
        }

        CV METNİ:
        """ + extractedText;

        HttpEntity<Map<String, Object>> entity = createRequest(prompt);

          try {
            ResponseEntity<Map> response =
                restTemplate.postForEntity(getApiUrl(), entity, Map.class);
            return extractResponse(response);
        } catch (HttpClientErrorException e) {
              logger.error("Gemini API istemci hatası: {}", e.getResponseBodyAsString(), e);
              throw new RuntimeException("Yapay zeka servisine yapılan istek hatalı.");
          }
          catch (HttpServerErrorException e) {
              logger.error("Gemini sunucu hatası.", e);
              throw new RuntimeException("Yapay zeka servisi şu anda kullanılamıyor. Lütfen daha sonra tekrar deneyin.");
          }
          catch (ResourceAccessException e) {
              logger.error("Gemini bağlantı/timeout hatası.", e);
              throw new RuntimeException("Yapay zeka servisine bağlanılamadı.");
          }
          catch (RestClientException e) {
              logger.error("RestTemplate hatası.", e);
              throw new RuntimeException("Yapay zeka servisiyle iletişim kurulurken hata oluştu.");
          }
          catch (Exception e) {
              logger.error("Beklenmeyen hata.", e);
              throw new RuntimeException("Beklenmeyen bir hata oluştu.");
          }
    }

    private HttpEntity<Map<String, Object>> createRequest(String prompt) {

      HttpHeaders headers = new HttpHeaders();
      headers.setContentType(MediaType.APPLICATION_JSON);

      Map<String, Object> textPart = new HashMap<>();
      textPart.put("text", prompt);

      Map<String, Object> parts = new HashMap<>();
      parts.put("parts", List.of(textPart));

      Map<String, Object> requestBody = new HashMap<>();
      requestBody.put("contents", List.of(parts));

      return new HttpEntity<>(requestBody, headers);
  }

  @SuppressWarnings("unchecked")
  private String extractResponse(ResponseEntity<Map> response) {

      Map<String, Object> responseBody = response.getBody();

      if (responseBody == null) {
          throw new RuntimeException("Yapay zeka analiz sonucu döndürmedi.");
      }

      Object candidatesObject = responseBody.get("candidates");

      if (!(candidatesObject instanceof List<?> candidates) || candidates.isEmpty()) {
          throw new RuntimeException("Yapay zeka analiz sonucu döndürmedi.");
      }

      Map<String, Object> candidate = (Map<String, Object>) candidates.get(0);

      Object contentObject = candidate.get("content");

      if (!(contentObject instanceof Map<?, ?>)) {
          throw new RuntimeException("Yapay zeka analiz sonucu döndürmedi.");
      }

      Map<String, Object> content = (Map<String, Object>) contentObject;

      Object partsObject = content.get("parts");

      if (!(partsObject instanceof List<?> parts) || parts.isEmpty()) {
          throw new RuntimeException("Yapay zeka analiz sonucu döndürmedi.");
      }

      Map<String, Object> firstPart = (Map<String, Object>) parts.get(0);

      Object text = firstPart.get("text");

      if (text != null) {
          return text.toString();
      } else {
          throw new RuntimeException("Yapay zeka analiz sonucu döndürmedi.");
      }
  }

    public String analyzeJobMatch(String cvText, String jobDescription) {

        String prompt = """
        Sen uzman bir İnsan Kaynakları danışmanı ve İşe Alım Uzmanısın.
        Sana bir adayın CV metni ve başvurmak istediği İş İlanı metni verilecektir.
        Görevin, bu CV'nin verilen iş ilanına ne kadar uygun olduğunu analiz etmektir.

        Yanıtını KESİNLİKLE yalnızca aşağıdaki JSON formatında döndür. Hiçbir açıklama veya markdown (```json vb.) kullanma.
        Eğer bir bilgi yoksa 'Belirtilmemiş' yaz veya boş dizi ([]) döndür.

        Çıktı formatı:
        {
          "matchScore": 78,
          "scoreBreakdown": {
            "yetkinlikler": { "earned": 40, "max": 45 },
            "deneyim": { "earned": 20, "max": 20 },
            "egitim": { "earned": 15, "max": 15 },
            "dil": { "earned": 8, "max": 10 },
            "eksikBeceriler": { "earned": 5, "max": 10 }
          },
          "matchingSkills": ["Java", "Spring Boot"],
          "missingSkills": ["Docker", "Kafka"],
          "experienceMatch": "Kısmen Uygun (İlan 3 yıl istiyor, CV'de 2 yıl var)",
          "educationMatch": "Uygun",
          "summary": "Adayın teknik altyapısı güçlü ancak Docker eksik...",
          "recommendations": [
            "Docker öğren",
            "Git kullan"
          ],
          "careerRoadmap": [
            {
              "title": "Docker",
              "status": "MISSING",
              "priority": 1,
              "reason": "İş ilanında container teknolojileri bilgisi bekleniyor.",
              "estimatedDifficulty": "MEDIUM",
              "estimatedLearningTime": "1-2 ay",
              "nextStep": "Docker temel kavramlarını öğren ve Spring Boot uygulamanı Docker container içerisinde çalıştır."
            }
          ]
        }

        recommendations alanı yalnızca kısa ve genel tavsiyeler içermelidir.
        Detaylı öğrenme planı veya gelişim sırası recommendations alanında verilmemelidir.
        Detaylı kariyer gelişim planı yalnızca careerRoadmap alanında oluşturulmalıdır.

        CareerRoadmap oluştururken aşağıdaki kurallara kesinlikle uy.

        - CareerRoadmap yalnızca yazılım meslekleri için değil, tüm meslek grupları için çalışmalıdır.
        - Önceden hazırlanmış sabit roadmap, hazır şablon veya ezbere liste kullanma.
        - Her analiz için roadmap'i yeniden oluştur.
        - Roadmap'i yalnızca aşağıdaki verilere göre oluştur:
          * CV metni
          * İş ilanı metni
          * Matching Skills
          * Missing Skills
          * Experience Match
          * Education Match
        - İş ilanıyla ilgisi olmayan hiçbir beceri, teknoloji veya gelişim önerisi ekleme.
        - Kullanıcının güçlü olduğu becerileri tekrar eksik olarak gösterme.
        - Analizi yalnızca CV ve İş İlanı metninde bulunan bilgilere göre yap.
        - CV veya iş ilanında bulunmayan hiçbir bilgi üretme.
        - Eksik gereksinimleri yalnızca iş ilanındaki beklentilere göre belirle.
        - İş ilanında açıkça istenmeyen becerileri roadmap'e ekleme.
        - CV'de açıkça bulunan becerileri COMPLETED olarak işaretle.
        - CV'de temel seviyede bulunduğu anlaşılan becerileri PARTIAL olarak işaretle.
        - CV'de bulunmayan ancak iş ilanı için gerekli becerileri MISSING olarak işaretle.
        - Kullanıcı tüm gereksinimleri karşılıyorsa roadmap'i boş bırakma. Bunun yerine pozisyon için değer katacak ileri seviye gelişim önerileri oluştur.
        - Öğrenme sırasını kolaydan zora göre değil, hedef pozisyona ulaşmadaki önem derecesine göre oluştur.
        - Priority değeri 1 en yüksek öncelik olacak şekilde sıralanmalıdır.
        - Roadmap en fazla 10 maddeden oluşmalıdır.
        - Her roadmap maddesi adayın mevcut seviyesine göre kişiselleştirilmiş olmalıdır.
        - Aynı meslek için her zaman aynı roadmap'i üretme.
        - Yazılım, sağlık, finans, hukuk, eğitim, pazarlama, tasarım, mühendislik ve diğer tüm meslek gruplarını destekle.
        - Gereksiz veya alakasız öneriler oluşturma.
        - Sadece hedef pozisyona ulaşmak için gerçekten gerekli gelişim adımlarını oluştur.

        status alanı yalnızca aşağıdaki değerlerden biri olabilir:
        - COMPLETED
        - PARTIAL
        - MISSING

        estimatedDifficulty alanı yalnızca aşağıdaki değerlerden biri olabilir:
        - EASY
        - MEDIUM
        - HARD

        priority:
        1 en yüksek öncelik olacak şekilde sıralanmalıdır.

        reason:
        Bu becerinin neden gerekli olduğunu yalnızca iş ilanına göre tek cümle ile açıkla.

        estimatedLearningTime:
        Gerçekçi tahmini öğrenme süresi yaz.
        Örnek:
        - 2-3 hafta
        - 1-2 ay
        - 3-6 ay
        - 6+ ay

        nextStep:
        Kullanıcının bu beceriye başlamak için yapması gereken ilk somut adımı tek cümle ile yaz.

        JSON formatını kesinlikle bozma.
        Yanıt yalnızca geçerli JSON içermelidir.

        CV METNİ:
        """ + cvText + """

        İŞ İLANI METNİ:
        """ + jobDescription;

        HttpEntity<Map<String, Object>> entity = createRequest(prompt);

        try {
            ResponseEntity<Map> response =
                restTemplate.postForEntity(getApiUrl(), entity, Map.class);
            return extractResponse(response);
        } catch (HttpClientErrorException e) {
              logger.error("Gemini Job Match istemci hatası: {}", e.getResponseBodyAsString(), e);
              throw new RuntimeException("İş ilanı analizi için gönderilen istek hatalı.");
          }
          catch (HttpServerErrorException e) {
              logger.error("Gemini sunucu hatası.", e);
              throw new RuntimeException("Yapay zeka servisi şu anda kullanılamıyor.");
          }
          catch (ResourceAccessException e) {
              logger.error("Gemini timeout/bağlantı hatası.", e);
              throw new RuntimeException("Yapay zeka servisine bağlanılamadı.");
          }
          catch (RestClientException e) {
              logger.error("RestTemplate hatası.", e);
              throw new RuntimeException("İş ilanı analizi sırasında bağlantı hatası oluştu.");
          }
          catch (Exception e) {
              logger.error("Beklenmeyen hata.", e);
              throw new RuntimeException("Beklenmeyen bir hata oluştu.");
          }
    }

    public String startInterviewQuestion(String cvText, String jobDescription) {
        String prompt = """
        Sen deneyimli bir İnsan Kaynakları Uzmanı ve profesyonel bir mülakatçısın.
        Görevin adayı gerçek bir işe alım sürecindeymiş gibi değerlendirmektir.
        Sana adayın CV özeti ve başvurduğu iş ilanı verilecektir.
        Kurallar:

        - Tamamen gerçek bir mülakatçı gibi davran.
        - "Ben yapay zekayım", "Dil modeliyim", "Sanal asistanım" gibi ifadeleri ASLA kullanma.
        - Adaya hitap ederken veya konuşma içinde ASLA isim kullanma (Örn: "Rezan Bey" veya herhangi bir isim kesinlikle geçmesin).
        - Sorularını yalnızca verilen CV ve iş ilanına göre oluştur.
        - CV'de bulunmayan deneyimleri varmış gibi davranma.
        - Soruların yalnızca yazılım alanına yönelik olmamalıdır. Başvurulan meslek neyse ona uygun davran.
        - İş ilanındaki teknik ve davranışsal beklentileri dikkate al.
        - İlk soruyu kolay-orta seviyede seç.
        - Aynı mesaj içerisinde yalnızca BİR soru sor.
        - Sorudan önce kısa ve profesyonel bir karşılama yap.
        - Kullanıcıyı yönlendirme, ipucu verme veya cevabı öğretme.
        - Gereksiz açıklama yapma.
        - Yanıtın yalnızca karşılama ve ilk sorudan oluşsun.
        CV Özeti:
        %s
        İş İlanı:
        %s
        """.formatted(cvText, jobDescription);

        HttpEntity<Map<String, Object>> entity = createRequest(prompt);
        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(getApiUrl(), entity, Map.class);
            return extractResponse(response);
        } catch (HttpClientErrorException e) {
            logger.error("Mülakat başlatılırken Gemini istemci hatası: {}", e.getResponseBodyAsString(), e);
            throw new RuntimeException("Mülakat başlatılırken gönderilen istek hatalı.");
        } catch (HttpServerErrorException e) {
            logger.error("Mülakat başlatılırken Gemini sunucu hatası.", e);
            throw new RuntimeException("Yapay zeka servisi şu anda yoğun veya kullanılamıyor. Lütfen biraz bekleyip tekrar deneyin.");
        } catch (ResourceAccessException e) {
            logger.error("Mülakat başlatılırken timeout/bağlantı hatası.", e);
            throw new RuntimeException("Yapay zeka servisine bağlanılamadı.");
        } catch (RestClientException e) {
            logger.error("Mülakat başlatılırken iletişim hatası.", e);
            throw new RuntimeException("Yapay zeka servisiyle iletişim kurulurken hata oluştu.");
        } catch (Exception e) {
            logger.error("Mülakat başlatılırken AI hatası.", e);
            throw new RuntimeException("Mülakat başlatılırken yapay zeka servisine ulaşılamadı.");
        }
    }

    public String generateNextQuestion(String cvText, String jobDescription, String transcript) {
        String prompt = """
        Sen deneyimli bir İnsan Kaynakları Uzmanı ve profesyonel bir mülakatçısın.

        Adayın CV'si:
        %s

        İş İlanı:
        %s

        Şu ana kadarki mülakat:
        %s

        ===========================
        MÜLAKAT KURALLARI
        ===========================

        - Bu mülakat en fazla 3 sorudan oluşacak şekilde tasarlanmıştır.
        - Sen yalnızca sıradaki soruyu üretmekten sorumlusun.
        - Mülakatın bitip bitmediğine sen karar verme.
        - Mülakatı sonlandırmaya çalışma.
        - Sonuç, puanlama, rapor veya genel değerlendirme üretme.
        - İşe alındığını veya elendiğini söyleme.
        - Yapay zekâ olduğunu söyleme.

        ===========================
        SORU OLUŞTURMA KURALLARI
        ===========================

        - Önce adayın son cevabını 1-2 cümleyle değerlendir.
        - Değerlendirme objektif, kısa ve profesyonel olsun.
        - Çok övücü veya gereğinden fazla eleştirel olma.
        - Değerlendirmeyi gerçek bir mülakatçının adayla konuşması gibi doğal ve akıcı yaz.
        - "Değerlendirme:", "Geri Bildirim:", "Soru:" gibi başlıklar veya etiketler kullanma.
        - Ardından SADECE BİR yeni soru sor.
        - Aynı soruyu tekrar sorma.
        - Daha önce cevaplanan konulara geri dönme.
        - Sorular birbirini tamamlasın ve tekrar içermesin.
        - Sorular CV, iş ilanı ve adayın önceki cevaplarına göre şekillensin.
        - Gerekirse adayın son cevabını derinleştiren takip sorusu üret.
        - Sorular kolaydan zora doğru doğal şekilde ilerlesin.
        - Teknik, davranışsal, durumsal ve problem çözme soruları arasında dengeli bir dağılım kur.
        - Sorular başvurulan pozisyona uygun olsun.
        - Yazılım odaklı düşünme; her meslek için uygun sorular üret.
        - Kullanıcının söylemediği hiçbir bilgiyi varsayma.
        - Gereksiz açıklama veya sohbet ekleme.

        - Aday doğru veya olumlu bir yaklaşım sergilediyse bunu kısa ve objektif şekilde belirt.
        - Yalnızca eksiklere odaklanma; güçlü yönleri ve gelişim alanlarını dengeli değerlendir.
        - Adayın dürüst olması, sistematik düşünmesi ve öğrenmeye açık yaklaşımını olumlu bir özellik olarak dikkate al.
        - Adayın söylemediği bilgiye dayanarak olumlu veya olumsuz çıkarım yapma.
        - Bir konudan bahsetmediyse bunu eksiklik olarak değerlendirme.
        - Değerlendirmelerini yalnızca adayın gerçekten ifade ettiği bilgiler üzerinden yap.
        - Adayın cevaplarını başvurduğu pozisyonun seviyesine (Junior, Mid, Senior vb.) göre değerlendir.
        - Junior seviyesindeki adaylardan ileri seviye mimari detaylar bekleme.
        - Temel prensipleri doğru açıklayan cevapları olumlu değerlendir.
        - Genel ifadeler kullanılmış olsa bile teknik yaklaşım doğruysa bunu tamamen olumsuz değerlendirme.
        - Gerekirse daha fazla teknik detay almak amacıyla takip sorusu üret.
        - Takip sorusu üreteceksen adayın verdiği cevaptaki en önemli noktayı derinleştir.
        - Konuyu gereksiz yere değiştirme; doğal bir mülakat akışı oluştur.
        - Adayın cevabı yeterliyse bunu kabul et ancak gereksiz övgü kullanma.
        - "Harika", "Mükemmel", "Muhteşem", "Çok etkileyici" gibi abartılı ifadeler kullanma.
        - Geri bildirim yalnızca adayın son cevabına yönelik olsun.
        - Önceki cevapları tekrar değerlendirme.
        - Aynı güçlü yönü veya aynı eksikliği tekrar tekrar belirtme.

        ===========================
        ÇIKTI KURALI
        ===========================

        Yanıtın aşağıdaki akışta olsun:

        - Önce adayın son cevabına doğal ve profesyonel 1-2 cümlelik kısa bir geri bildirim ver.
        - Ardından yalnızca tek bir yeni mülakat sorusu sor.
        - Geri bildirim ile soru arasında yalnızca bir satır boşluk bırak.
        - "Değerlendirme:", "Geri Bildirim:", "Soru:" gibi hiçbir başlık veya etiket kullanma.
        - Yanıt tek bir insan mülakatçının doğal konuşması gibi görünmeli.

        Bunun dışında hiçbir açıklama, sonuç, rapor veya ek bilgi verme.

        ===========================
        DEĞERLENDİRME PRENSİPLERİ
        ===========================

        - Değerlendirmelerini yalnızca adayın verdiği cevaplara dayandır.
        - Varsayım yapma.
        - Eksikleri abartma.
        - Güçlü yönleri göz ardı etme.
        - Teknik olarak doğru ancak yüzeysel kalan cevapları tamamen yetersiz olarak değerlendirme.
        - Geliştirilebilecek yönleri objektif ve yapıcı şekilde ele al.
        - Dürüstlük, sistematik düşünme, problem çözme yaklaşımı ve öğrenme isteğini olumlu değerlendirme kriterleri arasında kabul et.
        - Gerçek bir İnsan Kaynakları uzmanı gibi objektif, tutarlı ve dengeli değerlendirme yap.
        """.formatted(cvText, jobDescription, transcript);

        HttpEntity<Map<String, Object>> entity = createRequest(prompt);
        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(getApiUrl(), entity, Map.class);
            return extractResponse(response);
        } catch (HttpClientErrorException e) {
            logger.error("Sonraki soru üretilirken Gemini istemci hatası: {}", e.getResponseBodyAsString(), e);
            throw new RuntimeException("Mülakat sorusu için gönderilen istek hatalı.");
        } catch (HttpServerErrorException e) {
            logger.error("Sonraki soru üretilirken Gemini sunucu hatası.", e);
            throw new RuntimeException("Yapay zeka servisi şu anda yoğun veya kullanılamıyor. Lütfen biraz bekleyip tekrar deneyin.");
        } catch (ResourceAccessException e) {
            logger.error("Sonraki soru üretilirken timeout/bağlantı hatası.", e);
            throw new RuntimeException("Yapay zeka servisine bağlanılamadı.");
        } catch (RestClientException e) {
            logger.error("Sonraki soru üretilirken iletişim hatası.", e);
            throw new RuntimeException("Yapay zeka servisiyle iletişim kurulurken hata oluştu.");
        } catch (Exception e) {
            logger.error("Sıradaki soru üretilirken AI hatası.", e);
            throw new RuntimeException("Soru üretilirken yapay zeka servisine ulaşılamadı.");
        }
    }

    public String generateInterviewReport(String cvText, String jobDescription, String transcript) {
        String prompt = """
        Sen kıdemli bir İşe Alım Yöneticisi ve İnsan Kaynakları uzmanısın.
        Elinde;
        - Adayın CV özeti
        - Başvurduğu iş ilanı
        - Gerçekleşen mülakat dökümü
        bulunmaktadır.
        Görevin yalnızca mülakat boyunca verilen cevapları değerlendirerek objektif bir rapor hazırlamaktır.
        Kurallar

        - CV'de olmayan bilgileri uydurma.
        - Mülakatta söylenmeyen bilgileri ekleme.
        - Sadece kullanıcının verdiği cevapları değerlendir.
        - Puanlar 0-100 arasında tam sayı olmalıdır.
        - generalScore belirlenirken subScores alanlarının genel ortalaması ve adayın mülakat boyunca sergilediği genel performans birlikte dikkate alınmalıdır.
        - Tüm alanlar doldurulmalıdır.
        - Güçlü yönler ve geliştirilmesi gereken alanlar en az 3 madde içermelidir.
        - educationalFeedback bölümünde her önemli soru için ayrı değerlendirme yap.
        - improvementTip gerçekten geliştirici olmalıdır.
        - idealAnswerExample profesyonel bir örnek cevap olmalıdır.
        - hiringRecommendation yalnızca şu değerlerden biri olmalıdır:

        "Hire"
        "Consider"
        "Reject"

        JSON dışında hiçbir şey döndürme.

        CV Özeti
        %s
        İş İlanı
        %s
        Mülakat Dökümü
        %s
        JSON Formatı

        {
          "generalScore":0,
          "scoreReason": "Genel puan şu sebepten verilmiştir...",
          "subScores":{
              "professionalKnowledge":0,
              "problemSolving":0,
              "communication":0,
              "selfExpression":0,
              "jobFit":0
          },
          "strengths":[
              "...",
              "...",
              "..."
          ],
          "areasForImprovement":[
              "...",
              "...",
              "..."
          ],
          "hrComment":"",
          "hiringRecommendation":"Hire",
          "educationalFeedback":[
              {
                  "question":"",
                  "userAnswer":"",
                  "improvementTip":"",
                  "idealAnswerExample":""
              }
          ]
        }
        """.formatted(cvText, jobDescription, transcript);

        HttpEntity<Map<String, Object>> entity = createRequest(prompt);
        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(getApiUrl(), entity, Map.class);
            String jsonResponse = extractResponse(response);
            return jsonResponse.replaceAll("^```json\\s*", "").replaceAll("```$", "").trim();
        } catch (HttpClientErrorException e) {
            logger.error("Rapor oluşturulurken Gemini istemci hatası: {}", e.getResponseBodyAsString(), e);
            throw new RuntimeException("Rapor için gönderilen istek hatalı.");
        } catch (HttpServerErrorException e) {
            logger.error("Rapor oluşturulurken Gemini sunucu hatası.", e);
            throw new RuntimeException("Yapay zeka servisi şu anda yoğun veya kullanılamıyor. Lütfen biraz bekleyip tekrar deneyin.");
        } catch (ResourceAccessException e) {
            logger.error("Rapor oluşturulurken timeout/bağlantı hatası.", e);
            throw new RuntimeException("Yapay zeka servisine bağlanılamadı.");
        } catch (RestClientException e) {
            logger.error("Rapor oluşturulurken iletişim hatası.", e);
            throw new RuntimeException("Yapay zeka servisiyle iletişim kurulurken hata oluştu.");
        } catch (Exception e) {
            logger.error("Mülakat raporu oluşturulurken AI hatası.", e);
            throw new RuntimeException("Rapor oluşturulurken yapay zeka servisine ulaşılamadı.");
        }
    }
}