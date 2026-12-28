using WillianSuporte.Domain.TemplateRenderer;
using System.Net;

namespace WillianSuporte.Infrastructure.Communication
{
    public class TemplateRenderer : ITemplateRenderer
    {
        private readonly string _templateBasePath;
        public TemplateRenderer()
        {
            var outputTemplatesPath = Path.Combine(AppContext.BaseDirectory, "Templates", "Email");
            _templateBasePath = Directory.Exists(outputTemplatesPath)
                ? outputTemplatesPath
                : Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "..", "..", "..", "..", "WillianSuporte.Infrastructure", "Templates", "Email"));
        }
        public async Task<string> RenderAsync(string templateName, Dictionary<string, string> replacements)
        {
            if (!templateName.EndsWith(".html"))
            {
                templateName += ".html";
            }
            string filePath = Path.Combine(_templateBasePath, templateName);
            if (!File.Exists(filePath))
            {
                throw new FileNotFoundException($"O Template de email '{templateName}' não foi encontrado no caminho'{_templateBasePath}'.");
            }
            string htmlContent = await File.ReadAllTextAsync(filePath);
            foreach (var replacement in replacements)
            {
                htmlContent = htmlContent.Replace($"{{{{{replacement.Key}}}}}", WebUtility.HtmlEncode(replacement.Value));
            }
            return htmlContent;
        }
    }
}