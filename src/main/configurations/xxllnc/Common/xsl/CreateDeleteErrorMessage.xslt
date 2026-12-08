<xsl:stylesheet exclude-result-prefixes="xs xsl" version="3.0"
    xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
    xmlns:xs="http://www.w3.org/2001/XMLSchema"
    >
    <xsl:output method="text" />

    <xsl:param name="TargetUrl" select="''" as="xs:string" />
    <xsl:param name="StatusCode" select="''" as="xs:string" />

    <!-- Builds a readable error message from a ZGW API error response (json converted to xml). -->
    <xsl:template match="/">
        <xsl:variable name="reason" select="string-join((/*/title, /*/detail)[normalize-space(.) != ''], ' - ')" />
        <xsl:value-of select="concat('Failed to delete ', $TargetUrl, ' (HTTP ', $StatusCode, ')')" />
        <xsl:if test="$reason != ''">
            <xsl:value-of select="concat(': ', $reason)" />
        </xsl:if>
    </xsl:template>
</xsl:stylesheet>
